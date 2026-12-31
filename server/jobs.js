// Background work. Safe to run on more than one server at once.
import { db } from "./db.js";
import { config, hourNow, today } from "./config.js";
import { makeBackup, tidy } from "./backup.js";
import { sendQueued } from "./email.js";
import { catchUp } from "./payments.js";

export async function backupIfDue() {
  await tidy();
  const last = await db.one("select started_at from backups where kind='scheduled' and status='ok' order by started_at desc limit 1");
  const doneToday = last && today(last.started_at) === today(), overdue = !last || Date.now() - last.started_at > 25 * 36e5;
  if (doneToday || (hourNow() < config.backupHour && !overdue)) return false;
  if (await db.one("select 1 from backups where kind='scheduled' and status<>'ok' and started_at>now()-interval '55 minutes'")) return false;
  await makeBackup("scheduled");
  return true;
}
async function clean() {
  await db.query("delete from sessions where expires_at<now()");
  await db.query("delete from auth_tokens where expires_at<now()");
}
const guard = (name, fn) => { let busy = false; return async () => { if (busy) return; busy = true; try { await fn(); } catch (e) { console.error(name + ":", e.message); } finally { busy = false; } }; };
export function startJobs() {
  const every = (ms, name, fn) => { const f = guard(name, fn); f(); return setInterval(f, ms); };
  const timers = [every(15e3, "Email", sendQueued), every(10 * 60e3, "Backup", backupIfDue), every(10 * 60e3, "Card payments", catchUp), every(60 * 60e3, "Clean up", clean)];
  return () => timers.forEach(clearInterval);
}
