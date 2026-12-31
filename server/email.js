// Emails are saved first, then sent by a background worker that retries. Nothing is lost if the mail service is down.
import nodemailer from "nodemailer";
import { db } from "./db.js";
import { config, emailReady } from "./config.js";
import { open, seal } from "./crypto.js";
import { TEMPLATES } from "./templates.js";

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const money = c => (c < 0 ? "-" : "") + "$" + (Math.abs(c) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fillIn = (text, vars) => text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => vars[k] ?? "");

function page(body) {
  const blocks = body.split(/\n{2,}/).map(p => {
    const t = p.trim();
    if (/^https?:\/\/\S+$/.test(t)) return `<p><a href="${esc(t)}" style="display:inline-block;background:#0f1f3d;color:#fff;padding:12px 22px;border-radius:99px;text-decoration:none">Open</a></p><p style="font-size:13px;color:#5d6472;word-break:break-all">${esc(t)}</p>`;
    return `<p>${esc(t).replace(/\n/g, "<br>")}</p>`;
  }).join("");
  return `<!doctype html><html><body style="margin:0;background:#faf5ea;padding:24px 12px"><div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e3d9c4;border-radius:14px;padding:28px;font:16px/1.6 Arial,sans-serif;color:#26304a"><p style="font:500 24px Georgia,serif;color:#0f1f3d;margin-top:0">${esc(config.business)}</p>${blocks}</div></body></html>`;
}
export async function template(key, q = db) {
  const base = TEMPLATES[key], own = await q.one("select subject,body from email_templates where key=$1", [key]);
  return { key, name: base.name, vars: base.vars, subject: own?.subject ?? base.subject, body: own?.body ?? base.body, custom: Boolean(own) };
}
export async function render(key, vars, override, q) {
  const t = override || await template(key, q), v = { business_name: config.business, site_url: config.appUrl, ...vars };
  const text = fillIn(t.body, v).replace(/\n{3,}/g, "\n\n").trim();
  return { subject: fillIn(t.subject, v).replace(/[\r\n]+/g, " "), text, html: page(text) };
}
// q is the caller's transaction, so an email is only queued if the change it announces is saved
export async function queue(key, to, vars, q = db) {
  const m = await render(key, vars, null, q);
  return (await q.one("insert into emails(template,to_addr,subject,body_enc) values($1,$2,$3,$4) returning id", [key, to, m.subject, seal(JSON.stringify({ text: m.text, html: m.html }))])).id;
}

let transport;
const mailer = () => transport ||= nodemailer.createTransport(config.smtp.url, { connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000 });
export const sendNow = (to, m, id) => mailer().sendMail({ from: config.smtp.from, to, subject: m.subject, text: m.text, html: m.html, ...(id ? { messageId: `<${id}@${new URL(config.appUrl).hostname}>` } : {}) });

const WAIT = [1, 5, 30, 120, 720]; // minutes between tries
let running = false;
export async function sendQueued() {
  if (running || !emailReady()) return 0;
  running = true;
  let sent = 0;
  try {
    await db.query("update emails set status='failed',error='Not sent: older than three days' where status='queued' and created_at<now()-interval '3 days'");
    for (;;) {
      // Claiming pushes the next try back, so a crash or a second server can't send the same one straight away
      const m = await db.one("update emails set attempts=attempts+1,next_try_at=now()+interval '10 minutes' where id=(select id from emails where status='queued' and next_try_at<=now() order by id limit 1 for update skip locked) returning *");
      if (!m) break;
      try {
        await sendNow(m.to_addr, { subject: m.subject, ...JSON.parse(open(m.body_enc)) }, "mail-" + m.id);
        await db.query("update emails set status='sent',sent_at=now(),error=null where id=$1", [m.id]); sent++;
      } catch (e) {
        const wait = WAIT[m.attempts - 1];
        await db.query("update emails set status=$2,error=$3,next_try_at=now()+make_interval(mins=>$4) where id=$1", [m.id, wait ? "queued" : "failed", String(e.message).slice(0, 300), wait || 0]);
      }
    }
  } finally { running = false; }
  return sent;
}
export async function alertAdmins(key, vars) {
  const admins = await db.all("select email from users where role='admin' and not disabled");
  for (const a of admins) await queue(key, a.email, vars);
}
