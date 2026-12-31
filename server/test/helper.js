// Starts the real app against a real database, with small stand-ins for the mail server, Stripe and cloud storage.
import http from "node:http";
import crypto from "node:crypto";
import { SMTPServer } from "smtp-server";

const listen = s => new Promise(r => s.listen(0, "127.0.0.1", () => r((s.server || s).address().port)));
export const mails = [];
export const mail = { broken: false };
const smtp = new SMTPServer({ authOptional: true, disabledCommands: ["STARTTLS"], onData(st, s, cb) { let b = ""; st.on("data", c => b += c); st.on("end", () => { if (mail.broken) return cb(new Error("mailbox unavailable")); mails.push({ to: s.envelope.rcptTo.map(r => r.address).join(), raw: b, text: decode(b) }); cb(); }); } });
smtp.on("error", () => {});
function decode(raw) { // the plain-text part, with quoted-printable undone
  const part = raw.split(/^--.*$/m).find(p => /content-type: text\/plain/i.test(p)) || raw, [h, ...b] = part.split(/\r?\n\r?\n/), body = b.join("\n\n");
  if (/base64/i.test(h)) return Buffer.from(body, "base64").toString();
  return Buffer.from(body.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, x) => String.fromCharCode(parseInt(x, 16))), "latin1").toString();
}
const readBody = r => new Promise(ok => { const p = []; r.on("data", c => p.push(c)); r.on("end", () => ok(Buffer.concat(p))); });

export const stripe = { sessions: [], refunds: new Map(), calls: 0, fail: "" };
const stripeServer = http.createServer(async (q, r) => {
  const b = new URLSearchParams((await readBody(q)).toString()), send = (o, s = 200) => { r.writeHead(s, { "Content-Type": "application/json" }); r.end(JSON.stringify(o)); };
  if (q.url === "/v1/checkout/sessions") { const s = { id: "cs_" + stripe.sessions.length, url: "https://checkout.stripe.test/" + stripe.sessions.length, params: Object.fromEntries(b) }; stripe.sessions.push(s); return send(s); }
  if (q.url.startsWith("/v1/payment_intents/")) return send({ id: "pi", latest_charge: { balance_transaction: { fee: 3230 } } });
  if (q.url === "/v1/refunds") { stripe.calls++; if (stripe.fail) return send({ error: { type: "invalid_request_error", message: stripe.fail } }, 400); const k = q.headers["idempotency-key"]; if (!stripe.refunds.has(k)) stripe.refunds.set(k, { id: "re_" + stripe.refunds.size, status: "succeeded", amount: +b.get("amount"), metadata: { refund_id: b.get("metadata[refund_id]") } }); return send(stripe.refunds.get(k)); }
  send({ error: { message: "unknown" } }, 404);
});

export const cloud = { files: new Map(), down: false, corrupt: false };
const s3 = http.createServer(async (q, r) => {
  const b = await readBody(q), u = new URL(q.url, "http://x"), key = u.pathname.replace("/bucket/", "");
  if (cloud.down) { r.writeHead(503); return r.end("<Error><Code>SlowDown</Code></Error>"); }
  if (!/^AWS4-HMAC-SHA256 Credential=id\//.test(q.headers.authorization || "")) { r.writeHead(403); return r.end("<Error><Code>AccessDenied</Code></Error>"); }
  if (q.method === "PUT") { cloud.files.set(key, cloud.corrupt ? b.subarray(0, -5) : b); return r.end(); }
  if (q.method === "DELETE") { cloud.files.delete(key); r.writeHead(204); return r.end(); }
  if (u.searchParams.has("list-type")) return r.end(`<L>${[...cloud.files].map(([k, v]) => `<Contents><Key>${k}</Key><Size>${v.length}</Size></Contents>`).join("")}</L>`);
  if (!cloud.files.has(key)) { r.writeHead(404); return r.end("<Error><Code>NoSuchKey</Code></Error>"); }
  r.end(cloud.files.get(key));
});

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to an empty PostgreSQL database. Its contents are erased.");
if (!/test/.test(new URL(url).pathname)) throw new Error("The test database's name must contain \"test\", because the tests erase it.");
const [mailPort, stripePort, s3Port] = await Promise.all([listen(smtp), listen(stripeServer), listen(s3)]);
const appServer = http.createServer(), appPort = await listen(appServer);
export const base = `http://127.0.0.1:${appPort}`;
Object.assign(process.env, { NODE_ENV: "test", DATABASE_URL: url, APP_URL: base, ENCRYPTION_KEY: crypto.randomBytes(32).toString("base64"), SMTP_URL: `smtp://127.0.0.1:${mailPort}`, MAIL_FROM: "Farway <hello@example.com>", STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_test", STRIPE_API_HOST: `http://127.0.0.1:${stripePort}`, BACKUP_S3_ENDPOINT: `http://127.0.0.1:${s3Port}`, BACKUP_S3_BUCKET: "bucket", BACKUP_S3_ACCESS_KEY_ID: "id", BACKUP_S3_SECRET_ACCESS_KEY: "secret", BUSINESS_TIMEZONE: "UTC", BACKUP_HOUR: "0", ADMIN_EMAIL: "", ADMIN_PASSWORD: "" });

export const { db, tx, migrate, pool } = await import("../db.js");
await pool.query("drop schema public cascade; create schema public");
await migrate();
const { makeApp } = await import("../app.js");
appServer.on("request", makeApp());
export const { sendQueued } = await import("../email.js");
export const { checkBooks, profitAndLoss, balanceSheet, balanceOf, A } = await import("../ledger.js");
export const { createAdmin } = await import("../auth.js");
export const today = new Date().toISOString().slice(0, 10);
export const addDays = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

// A browser with its own cookie
export function browser() {
  let cookie = "";
  const call = async (method, path, body, more = {}) => {
    const r = await fetch(base + "/api" + path, { method, headers: { ...(body && !Buffer.isBuffer(body) ? { "Content-Type": "application/json" } : {}), Cookie: cookie, Origin: base, ...more }, body: Buffer.isBuffer(body) ? body : body && JSON.stringify(body) });
    const set = r.headers.getSetCookie().find(c => /session=/.test(c)); if (set) cookie = set.split(";")[0];
    const buf = Buffer.from(await r.arrayBuffer()); let data; try { data = JSON.parse(buf); } catch { data = buf; }
    return { status: r.status, data, headers: r.headers };
  };
  return { get: p => call("GET", p), post: (p, b = {}, m) => call("POST", p, b, m), put: (p, b) => call("PUT", p, b), del: p => call("DELETE", p), get cookie() { return cookie; }, set cookie(v) { cookie = v; } };
}
export async function person(role, email = `${role}@example.com`) {
  await createAdmin(email, "correct horse battery"); if (role !== "admin") await db.query("update users set role=$2 where email=$1", [email, role]);
  const b = browser(), r = await b.post("/login", { email, password: "correct horse battery" }); if (r.status !== 200) throw new Error(JSON.stringify(r.data)); return b;
}
export async function stripeEvent(type, object) {
  const body = JSON.stringify({ id: "evt_" + crypto.randomUUID(), object: "event", type, data: { object } }), t = Math.floor(Date.now() / 1000), v1 = crypto.createHmac("sha256", "whsec_test").update(`${t}.${body}`).digest("hex");
  return fetch(base + "/api/stripe/webhook", { method: "POST", headers: { "Content-Type": "application/json", "Stripe-Signature": `t=${t},v1=${v1}` }, body });
}
export const itinerary = { from: "Miami", style: "Balanced", stops: [{ place: "St. Lucia", nights: 2, stay: "Guesthouse" }], days: [{ place: "St. Lucia", activities: ["Snorkelling"] }, { place: "St. Lucia", activities: [] }] };
let n = 0;
// Takes a booking as far as asked: requested, quoted, accepted or confirmed. Price 1,000.00, costs 600.00 + 200.00.
export async function booking(customer, staff, upTo = "confirmed", dates = [today, today]) {
  const must = r => { if (r.status >= 300) throw new Error(JSON.stringify(r.data)); return r.data; };
  const { ref } = must(await customer.post("/bookings", { title: "Island week", itinerary, start_date: dates[0], end_date: dates[1], travellers: 2, notes: "Quiet room", phone: "+1 721 555 0100", estimate_cents: 95000 }));
  const { id } = await db.one("select id from bookings where ref=$1", [ref]), out = { id, ref };
  if (upTo === "requested") return out;
  const s = async (name, kind) => must(await staff.post("/admin/suppliers", { name: `${name} ${++n}`, kind })).id;
  out.air = await s("Air", "airline"); out.hotel = await s("Hotel", "hotel");
  must(await staff.put(`/admin/bookings/${id}/items`, { items: [{ kind: "flight", description: "Miami to St. Lucia", supplier_id: out.air, supplier_ref: "ABC123", cost_cents: 60000, price_cents: 70000 }, { kind: "hotel", description: "Guesthouse, 2 nights", supplier_id: out.hotel, supplier_ref: "H-9", cost_cents: 20000, price_cents: 30000 }] }));
  must(await staff.post(`/admin/bookings/${id}/quote`)); if (upTo === "quoted") return out;
  must(await customer.post(`/bookings/${ref}/accept`)); if (upTo === "accepted") return out;
  must(await staff.post(`/admin/bookings/${id}/confirm`)); return out;
}
export async function stop() { smtp.close(); for (const s of [stripeServer, s3, appServer]) { s.closeAllConnections(); s.close(); } await pool.end(); }
