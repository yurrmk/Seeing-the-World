import pg from "pg";
import { readdir, readFile } from "node:fs/promises";
import { config } from "./config.js";

pg.types.setTypeParser(20, v => { const n = Number(v); if (!Number.isSafeInteger(n)) throw new Error("Number too large"); return n; }); // bigint: money in cents
pg.types.setTypeParser(1082, v => v); // dates stay as YYYY-MM-DD

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10, connectionTimeoutMillis: 10000, ...(config.databaseSsl ? { ssl: { rejectUnauthorized: true } } : {}) });
pool.on("error", e => console.error("Database connection lost:", e.message));

const wrap = c => ({
  query: (t, p) => c.query(t, p),
  all: async (t, p) => (await c.query(t, p)).rows,
  one: async (t, p) => (await c.query(t, p)).rows[0],
});
export const db = wrap(pool);

// Everything inside fn is saved together, or not at all
export async function tx(fn, mode = "") {
  const c = await pool.connect();
  let broken;
  try {
    await c.query("begin " + mode);
    const out = await fn(wrap(c));
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch(x => { broken = x; });
    throw e;
  } finally { c.release(broken); }
}

// Runs fn only if no other copy of the server is doing the same job
export async function withLock(name, fn) {
  const c = await pool.connect();
  try {
    const { rows: [r] } = await c.query("select pg_try_advisory_lock(hashtext($1)) ok", [name]);
    if (!r.ok) return { busy: true };
    try { return { value: await fn() }; } finally { await c.query("select pg_advisory_unlock(hashtext($1))", [name]); }
  } finally { c.release(); }
}

const dir = new URL("./migrations/", import.meta.url);
export async function migrate() {
  const c = await pool.connect();
  try {
    await c.query("select pg_advisory_lock(hashtext('migrate'))");
    await c.query("create table if not exists schema_migrations(name text primary key, applied_at timestamptz not null default now())");
    const done = new Set((await c.query("select name from schema_migrations")).rows.map(r => r.name));
    for (const f of (await readdir(dir)).filter(f => f.endsWith(".sql")).sort()) {
      if (done.has(f)) continue;
      await c.query("begin");
      try {
        await c.query(await readFile(new URL(f, dir), "utf8"));
        await c.query("insert into schema_migrations(name) values($1)", [f]);
        await c.query("commit");
        console.log("Database updated:", f);
      } catch (e) { await c.query("rollback"); throw e; }
    }
  } finally { await c.query("select pg_advisory_unlock(hashtext('migrate'))").catch(() => {}); c.release(); }
}
export const schemaVersion = async (q = db) => (await q.one("select max(name) v from schema_migrations")).v;
