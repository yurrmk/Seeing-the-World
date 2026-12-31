// Backups: one encrypted file with every row, read back and checked before it counts as good.
// File: "STWB1\n", one line of plain JSON (when, version, row counts), then AES-256-GCM of gzipped lines.
import { createGzip, gunzipSync } from "node:zlib";
import { once } from "node:events";
import { db, schemaVersion, tx, withLock } from "./db.js";
import { config } from "./config.js";
import { keyMark, openBytes, sealBytes, sha256 } from "./crypto.js";
import { place, storage } from "./storage.js";
import { alertAdmins, render, sendNow } from "./email.js";
import { record } from "./activity.js";
import { bad, conflict, missing } from "./errors.js";

// In the order rows must go back in, parents before children
export const TABLES = ["users", "itineraries", "saved_items", "suppliers", "bookings", "booking_items", "booking_updates", "accounts", "journals", "journal_lines", "settings", "payments", "refunds", "supplier_payments", "expense_categories", "expenses", "files", "email_templates", "emails", "activity_log"];
export const LEFT_OUT = ["schema_migrations", "sessions", "auth_tokens", "backups"]; // rebuilt, short-lived, or a record of the backups themselves
const MAGIC = "STWB1\n", KEYED = { journals: 1, journal_lines: 1, booking_updates: 1, payments: 1, refunds: 1, supplier_payments: 1, expense_categories: 1, expenses: 1, emails: 1 };

async function snapshot() {
  const gz = createGzip(), parts = [], counts = {};
  gz.on("data", c => parts.push(c));
  const ended = once(gz, "end");
  // One repeatable-read transaction, so every table is from the same moment
  const schema = await tx(async q => {
    for (const t of TABLES) {
      counts[t] = 0;
      await q.query(`declare c no scroll cursor for select row_to_json(t)::text r from ${t} t${t === "journals" ? " order by id" : ""}`);
      for (;;) {
        const rows = await q.all(`fetch ${t === "files" ? 5 : 500} from c`);
        if (!rows.length) break;
        counts[t] += rows.length;
        if (!gz.write(JSON.stringify([t]).slice(0, -1) + ",[" + rows.map(r => r.r).join(",") + "]]\n")) await once(gz, "drain");
      }
      await q.query("close c");
    }
    return schemaVersion(q);
  }, "isolation level repeatable read read only");
  gz.end(); await ended;
  const head = JSON.stringify({ made: new Date().toISOString(), schema, key: keyMark(), counts });
  return { schema, rows: Object.values(counts).reduce((a, b) => a + b, 0), data: Buffer.concat([Buffer.from(MAGIC + head + "\n"), sealBytes(Buffer.concat(parts))]) };
}

export function readHead(buf) {
  if (buf.subarray(0, MAGIC.length).toString() !== MAGIC) throw bad("This isn't a backup file from this system.");
  const end = buf.indexOf(10, MAGIC.length);
  return { head: JSON.parse(buf.subarray(MAGIC.length, end).toString()), body: buf.subarray(end + 1) };
}
export function unpack(buf) {
  const { head, body } = readHead(buf);
  if (head.key !== keyMark()) throw bad("This backup was made with a different ENCRYPTION_KEY. Set that key first.");
  let plain;
  try { plain = gunzipSync(openBytes(body)); } catch { throw bad("This backup is damaged and can't be opened."); }
  const batches = []; let at = 0; const counts = Object.fromEntries(TABLES.map(t => [t, 0]));
  while (at < plain.length) {
    const nl = plain.indexOf(10, at), text = plain.subarray(at, nl).toString(), t = JSON.parse(text.slice(0, text.indexOf(",")) + "]")[0];
    if (!TABLES.includes(t)) throw bad("This backup holds an unknown table: " + t);
    // Rows stay as text, so PostgreSQL reads back exactly what it wrote
    batches.push([t, text.slice(text.indexOf(",") + 1, -1)]); at = nl + 1;
  }
  for (const [t, rows] of batches) counts[t] += JSON.parse(rows).length;
  for (const t of TABLES) if (counts[t] !== head.counts[t]) throw bad(`This backup is incomplete: ${t} has ${counts[t]} rows instead of ${head.counts[t]}.`);
  return { head, batches };
}

export async function makeBackup(kind, req) {
  const run = await withLock("backup", async () => {
    const file = `${new Date().toISOString().replace(/[:.]/g, "-")}-${kind}.stwb`;
    const { id } = await db.one("insert into backups(kind,status,location,file,created_by) values($1,'running',$2,$3,$4) returning id", [kind, place, file, req?.user?.email || req?.actor || "daily schedule"]);
    try {
      const s = await snapshot(), sum = sha256(s.data);
      await storage[place].put(file, s.data);
      const back = await storage[place].get(file);
      if (sha256(back) !== sum) throw new Error("The stored copy doesn't match what was sent");
      unpack(back);
      await db.query("update backups set status='ok',finished_at=now(),size=$2,sha256=$3,rows=$4,schema_version=$5 where id=$1", [id, s.data.length, sum, s.rows, s.schema]);
      await record(req, "Backup made", id, { kind, rows: s.rows });
      return db.one("select * from backups where id=$1", [id]);
    } catch (e) {
      console.error("Backup failed:", e);
      await failed(id, e.message, kind);
      throw e;
    }
  });
  if (run.busy) throw conflict("A backup is already running.");
  return run.value;
}
async function failed(id, error, kind) {
  const vars = { time: new Date().toISOString(), error, link: `${config.appUrl}/admin/#backups` };
  try {
    await db.query("update backups set status='failed',finished_at=now(),error=$2 where id=$1", [id, error]);
    // One email for each stretch of failures, not one an hour
    const before = await db.one("select status from backups where kind=$2 and id<>$1 order by started_at desc limit 1", [id, kind]);
    if (kind !== "scheduled" || before?.status !== "failed") await alertAdmins("backup_failed", vars);
    await record(null, "Backup failed", id, { error });
  } catch (e) {
    // The database itself is down, so try to reach the first administrator directly
    if (config.firstAdmin.email && config.smtp.url) await render("backup_failed", vars, (await import("./templates.js")).TEMPLATES.backup_failed).then(m => sendNow(config.firstAdmin.email, m)).catch(x => console.error("Backup alert couldn't be sent:", x.message));
  }
}

export async function load(id) {
  const b = await db.one("select * from backups where id=$1", [id]);
  if (!b || b.status !== "ok" || b.removed_at) throw missing("That backup isn't available.");
  const buf = await storage[b.location].get(b.file);
  if (b.sha256 && sha256(buf) !== b.sha256) throw bad("This backup file has changed since it was made, so it can't be trusted.");
  return { b, buf };
}

export async function restore(id, req) {
  const { b, buf } = await load(id), { head, batches } = unpack(buf), now = await schemaVersion();
  if (head.schema !== now) throw conflict(`This backup is from database version ${head.schema}, and the site now uses ${now}. Go back to the matching release first, restore, then update again.`);
  // Keep a way back. On a new, empty system there's nothing to keep.
  const safety = (await db.one("select count(*) n from users where role<>'admin'")).n || (await db.one("select count(*) n from journals")).n ? await makeBackup("before_restore", req) : null;
  await tx(async q => {
    await q.query("set local app.restoring='on'");
    await q.query(`truncate ${TABLES.filter(t => t !== "activity_log").join(",")},sessions,auth_tokens`);
    for (const [t, rows] of batches) await q.query(`insert into ${t} select * from json_populate_recordset(null::${t},$1::json)${t === "activity_log" ? " on conflict do nothing" : ""}`, [rows]);
    for (const t in KEYED) await q.query(`select setval(pg_get_serial_sequence('${t}','id'),(select coalesce(max(id),0)+1 from ${t}),false)`);
    // Old queued work must not run a second time
    await q.query("update emails set status='failed',error='Not sent: restored from a backup' where status='queued'");
    await q.query("update refunds set status='failed',error='Unfinished when this backup was made. Check Stripe before trying again.' where status='pending'");
    await record(req, "Backup restored", id, { made: head.made, rows: b.rows }, q);
  });
  return { made: head.made, safety: safety?.id || null };
}

// Finds backup files this database doesn't know about, such as after moving to a new server
export async function findBackups() {
  let found = 0;
  for (const x of await storage[place].list()) {
    if (await db.one("select 1 from backups where file=$1", [x.file])) continue;
    const buf = await storage[place].get(x.file); let h;
    try { h = readHead(buf).head; } catch { continue; }
    await db.query("insert into backups(kind,status,started_at,finished_at,location,file,size,sha256,rows,schema_version,created_by) values('found','ok',$1,$1,$2,$3,$4,$5,$6,$7,'found in storage')", [h.made, place, x.file, x.size, sha256(buf), Object.values(h.counts).reduce((a, b) => a + b, 0), h.schema]); found++;
  }
  return found;
}

export async function tidy() {
  await db.query("update backups set status='failed',finished_at=now(),error='Stopped before it finished' where status='running' and started_at<now()-interval '1 hour'");
  // The newest seven good backups always stay
  const old = await db.all("select * from backups where status='ok' and removed_at is null and started_at<now()-make_interval(days=>$1) and id not in(select id from backups where status='ok' and removed_at is null order by started_at desc limit 7)", [config.backupKeepDays]);
  for (const b of old) { try { await storage[b.location].remove(b.file); await db.query("update backups set removed_at=now() where id=$1", [b.id]); } catch (e) { console.warn("Old backup not removed:", e.message); } }
}
export async function status() {
  const last = await db.one("select * from backups where status='ok' and removed_at is null order by started_at desc limit 1"), latest = await db.one("select * from backups order by started_at desc limit 1");
  const hours = last ? (Date.now() - last.started_at) / 36e5 : null;
  return { place, last, latest, state: latest?.status === "failed" ? "failed" : !last ? "none" : hours > 26 ? "late" : "ok", hour: config.backupHour, timezone: config.timezone };
}
