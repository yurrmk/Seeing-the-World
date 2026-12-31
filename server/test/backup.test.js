import test, { after } from "node:test";
import assert from "node:assert/strict";
import { booking, browser, checkBooks, cloud, db, mails, person, sendQueued, stop, today } from "./helper.js";
const { config } = await import("../config.js"), B = await import("../backup.js"), { backupIfDue } = await import("../jobs.js");
after(stop);
const PW = { password: "correct horse battery" };
let admin = await person("admin"); const cust = await person("customer", "pat@example.com");
const ok = r => { assert.ok(r.status < 300, JSON.stringify(r.data)); return r.data; };
const dump = async () => { const o = {}; for (const t of B.TABLES.filter(t => t !== "activity_log")) o[t] = (await db.all(`select row_to_json(t)::text r from ${t} t order by 1`)).map(r => r.r); return o; };

test("every table is either backed up or left out on purpose", async () => {
  const all = (await db.all("select tablename t from pg_tables where schemaname='public'")).map(r => r.t).sort();
  assert.deepEqual([...B.TABLES, ...B.LEFT_OUT].sort(), all);
});
test("a restore brings back exactly what was there", async () => {
  const b = await booking(cust, admin); ok(await admin.post(`/admin/bookings/${b.id}/payments`, { amount: 25000, method: "bank", date: today }));
  const cat = (await db.one("select id from expense_categories where name='Marketing'")).id, e = ok(await admin.post("/admin/expenses", { category_id: cat, description: "Ads, “50% off”\nline", amount: 999, date: today, paid: true, from: "bank" }).then(r => r.status === 400 ? admin.post("/admin/expenses", { category_id: cat, description: "Ads, “50% off”", amount: 999, date: today, paid: true, from: "bank" }) : r));
  ok(await admin.post(`/admin/expenses/${e.id}/files?name=r.pdf`, Buffer.concat([Buffer.from("%PDF-"), Buffer.from(Array.from({ length: 5000 }, (_, i) => i % 256))])));
  ok(await admin.put("/admin/books-closed", { through: "2020-12-31" })); await sendQueued();
  const before = await dump(), { backup } = ok(await admin.post("/admin/backups")); assert.equal(backup.status, "ok"); assert.equal(backup.location, "cloud");
  const stored = [...cloud.files.values()].at(-1); assert.ok(!stored.includes("pat@example.com"), "the file is encrypted");
  // Damage: new data, changed data
  await booking(cust, admin, "quoted"); await db.query("update users set name='Changed' where email='pat@example.com'"); await db.query("delete from files");
  assert.equal((await admin.post(`/admin/backups/${backup.id}/restore`, { password: "wrong" })).status, 403);
  const r = ok(await admin.post(`/admin/backups/${backup.id}/restore`, PW)); assert.ok(r.safety);
  assert.deepEqual(await dump(), before); assert.ok((await checkBooks()).ok);
  assert.equal((await admin.get("/admin/me")).status, 401, "everyone is signed out"); admin = await person("admin");
  assert.ok(await db.one("select 1 from activity_log where action='Backup restored'"));
  // New records carry on from the right numbers, and the safety copy can undo the restore
  await cust.post("/login", { email: "pat@example.com", ...PW }); await booking(cust, admin); assert.ok((await checkBooks()).ok);
  await B.restore(r.safety, { actor: "test" }); assert.equal((await db.one("select name from users where email='pat@example.com'")).name, "Changed"); admin = await person("admin");
});
test("a restore doesn't resend waiting emails or unfinished refunds", async () => {
  await browser().post("/forgot", { email: "pat@example.com" }); await db.query("insert into refunds(booking_id,amount_cents,method,reason) select id,100,'stripe','r' from bookings limit 1");
  const b = await B.makeBackup("manual"); await sendQueued(); const n = mails.length;
  await B.restore(b.id, { actor: "test" }); await sendQueued(); assert.equal(mails.length, n); assert.equal((await db.one("select status from refunds where method='stripe'")).status, "failed"); admin = await person("admin");
});
test("a system that lost its database can find and restore its cloud backups", async () => {
  const b = await B.makeBackup("manual"), before = await dump(); await db.query("delete from backups"); await db.query(`truncate ${B.TABLES.join(",")} cascade`);
  assert.ok(await B.findBackups() >= 1); const f = await db.one("select id from backups where file=$1", [b.file]); await B.restore(f.id, { actor: "test" }); assert.deepEqual(await dump(), before); admin = await person("admin");
});
test("failures are recorded, emailed once and retried", async () => {
  await db.query("delete from backups"); cloud.down = true; await assert.rejects(backupIfDue()); assert.equal(await backupIfDue(), false, "waits before trying again");
  await db.query("update backups set started_at=started_at-interval '1 hour'"); await assert.rejects(backupIfDue()); await sendQueued();
  assert.equal(mails.filter(m => /backup started at/.test(m.text)).length, 1); assert.equal(ok(await admin.get("/admin/backups")).status.state, "failed");
  cloud.down = false; await db.query("update backups set started_at=started_at-interval '1 hour'"); assert.equal(await backupIfDue(), true); assert.equal(await backupIfDue(), false, "once a day"); assert.equal(ok(await admin.get("/admin/backups")).status.state, "ok");
});
test("damaged, altered or foreign backups are refused before anything changes", async () => {
  cloud.corrupt = true; await assert.rejects(B.makeBackup("manual"), /stored copy/); cloud.corrupt = false;
  const b = await B.makeBackup("manual"), k = "backups/" + b.file, good = cloud.files.get(k), before = await dump(); const x = Buffer.from(good); x[x.length - 9] ^= 1; cloud.files.set(k, x);
  await assert.rejects(B.restore(b.id), /changed/); await db.query("update backups set sha256=null where id=$1", [b.id]); await assert.rejects(B.restore(b.id), /damaged/); cloud.files.set(k, good);
  const key = config.key; config.key = Buffer.alloc(32, 7); await assert.rejects(B.restore(b.id), /ENCRYPTION_KEY/); config.key = key; assert.deepEqual(await dump(), before);
  await db.query("insert into schema_migrations values('999_future.sql')"); await assert.rejects(B.restore(b.id), /version/); await db.query("delete from schema_migrations where name='999_future.sql'");
});
test("old backups are cleared, but the newest stay", async () => {
  await db.query("delete from backups"); for (let i = 0; i < 9; i++) await B.makeBackup("manual"); await db.query("update backups set started_at=started_at-interval '90 days'"); await B.tidy();
  assert.equal((await db.one("select count(*) n from backups where removed_at is null")).n, 7);
});
