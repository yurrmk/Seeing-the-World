// Commands for the person who runs the server. See docs/BUSINESS-SYSTEM.md.
import { configProblems, config } from "./config.js";
if (configProblems.length) { console.error("- " + configProblems.join("\n- ")); process.exit(1); }
const { db, migrate, pool } = await import("./db.js"), B = await import("./backup.js"), [cmd, arg, sure] = process.argv.slice(2), who = { actor: "command line" };
try {
  await migrate();
  if (cmd === "create-admin") { if (!config.firstAdmin.email || !config.firstAdmin.password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD first"); await (await import("./auth.js")).createAdmin(config.firstAdmin.email, config.firstAdmin.password); console.log("Administrator ready:", config.firstAdmin.email); }
  else if (cmd === "backup") { const b = await B.makeBackup("manual", who); console.log(`Backup made and checked: ${b.file}, ${b.rows} rows, ${b.location} storage`); }
  else if (cmd === "list") { await B.findBackups(); for (const b of await db.all("select * from backups where status='ok' and removed_at is null order by started_at")) console.log(b.id, b.started_at.toISOString(), b.kind, b.location, b.rows + " rows"); }
  else if (cmd === "restore") { if (!arg || sure !== "--yes") throw new Error("Use: npm run backup:restore -- <backup id> --yes\nThis replaces all current data. A safety backup is made first."); const r = await B.restore(arg, who); console.log("Restored the backup made", r.made, r.safety ? "\nSafety backup: " + r.safety : ""); }
  else if (cmd === "check-books") { const r = await (await import("./ledger.js")).checkBooks(); for (const c of r.checks) console.log(c.ok ? "OK  " : "FAIL", c.name, c.actual); if (!r.ok) process.exitCode = 1; }
  else throw new Error("Commands: create-admin, backup, list, restore, check-books");
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { await pool.end(); }
