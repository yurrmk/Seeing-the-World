// What visitors and customers can do
import express from "express";
import { rateLimit } from "express-rate-limit";
import { db, tx } from "../db.js";
import { config, emailReady, stripeReady, today } from "../config.js";
import { check } from "../check.js";
import { checkPassword, hashPassword } from "../crypto.js";
import { endSession, isStaff, issueToken, setPassword, signIn, signedIn, startSession, useToken } from "../auth.js";
import { queue } from "../email.js";
import { record } from "../activity.js";
import * as B from "../bookings.js";
import { checkout } from "../payments.js";
import { bad, missing, Problem } from "../errors.js";

export const router = express.Router();
const slow = (limit, minutes) => rateLimit({ windowMs: minutes * 60e3, limit, standardHeaders: true, legacyHeaders: false, message: { error: "Too many tries. Please wait a few minutes." } });
const link = (page, t) => `${config.appUrl}/#${page}-${t}`;
const me = u => u && { name: u.name, email: u.email, role: u.role, staff: isStaff(u), home_city: u.home_city, currency: u.currency };

router.get("/health", async (req, res) => { await db.query("select 1"); res.json({ ok: true }); });
router.get("/me", (req, res) => res.json({ user: me(req.user) || null, email: emailReady(), cards: stripeReady(), today: today() }));

router.post("/register", slow(10, 60), async (req, res) => {
  if (!emailReady()) throw new Problem(503, "New accounts aren't open yet, because email isn't set up on this site.");
  const i = check("register", req.body), hash = await hashPassword(i.password);
  await tx(async q => {
    const u = await q.one("insert into users(email,name,password_hash,home_city) values($1,$2,$3,$4) on conflict(email) do nothing returning id", [i.email, i.name, hash, i.home_city]);
    if (u) { await queue("verify", i.email, { customer_name: i.name, link: link("verify", await issueToken(q, u.id, "verify", 48)) }, q); await record({ actor: i.email, ip: req.ip }, "Customer registered", null, null, q); return; }
    // The page says the same thing either way, so nobody can test which emails have accounts
    const old = await q.one("select * from users where email=$1", [i.email]);
    if (old.disabled) return;
    if (old.email_verified_at) await queue("already_registered", i.email, { customer_name: old.name, link: link("reset", await issueToken(q, old.id, "reset", 1)) }, q);
    else { await q.query("update users set name=$2,password_hash=$3 where id=$1", [old.id, i.name, hash]); await queue("verify", i.email, { customer_name: i.name, link: link("verify", await issueToken(q, old.id, "verify", 48)) }, q); }
  });
  res.json({ ok: true });
});
// Asks for the password too. Otherwise a stranger could sign up with your address and get in once you click the link.
router.post("/verify", slow(20, 60), async (req, res) => {
  const { token, password } = check("verify", req.body);
  const u = await tx(async q => {
    const id = await useToken(q, token, "verify"), u = await q.one("select * from users where id=$1 and not disabled for update", [id]);
    if (!u || !await checkPassword(password, u.password_hash)) throw bad("That isn't the password chosen for this account. If you forgot it, or didn't sign up yourself, choose a new one with \"I forgot my password\".");
    await q.query("update users set email_verified_at=now(),last_login_at=now() where id=$1", [id]);
    await queue("welcome", u.email, { customer_name: u.name }, q);
    return u;
  });
  await startSession(res, u);
  res.json({ user: me(u) });
});
router.post("/login", slow(20, 15), async (req, res) => {
  const i = check("login", req.body), u = await signIn(i.email, i.password);
  await startSession(res, u);
  if (isStaff(u)) await record({ user: u, ip: req.ip }, "Staff signed in");
  res.json({ user: me(u) });
});
router.post("/logout", async (req, res) => { await endSession(req, res); res.json({ ok: true }); });
router.post("/forgot", slow(8, 60), async (req, res) => {
  const { email } = check("email", req.body);
  await tx(async q => {
    const u = await q.one("select * from users where email=$1 and not disabled", [email]);
    if (u) await queue("reset", email, { customer_name: u.name, link: link("reset", await issueToken(q, u.id, "reset", 1)) }, q);
  });
  res.json({ ok: true });
});
router.post("/reset", slow(20, 60), async (req, res) => {
  const i = check("reset", req.body);
  await tx(async q => { const id = await useToken(q, i.token, "reset"); await setPassword(q, id, i.password); const u = await q.one("select email from users where id=$1", [id]); await record({ actor: u.email, ip: req.ip }, "Password changed", null, null, q); });
  res.json({ ok: true });
});

const mine = express.Router().use(signedIn);
mine.put("/profile", async (req, res) => { const i = check("profile", req.body); await db.query("update users set name=$2,home_city=$3,currency=$4 where id=$1", [req.user.id, i.name, i.home_city, i.currency]); res.json({ ok: true }); });
mine.put("/password", slow(10, 15), async (req, res) => {
  const i = check("password", req.body), u = await db.one("select * from users where id=$1", [req.user.id]);
  if (!await checkPassword(i.current, u.password_hash)) throw bad("Your current password isn't right.");
  await setPassword(db, u.id, i.password); await startSession(res, u); await record(req, "Password changed");
  res.json({ ok: true });
});
mine.get("/itineraries", async (req, res) => res.json({ trips: (await db.all("select data from itineraries where user_id=$1 order by updated_at", [req.user.id])).map(r => r.data) }));
mine.put("/itineraries", async (req, res) => {
  const { trips } = check("itineraries", req.body);
  await tx(async q => {
    await q.query("select 1 from users where id=$1 for update", [req.user.id]);
    await q.query("delete from itineraries where user_id=$1 and id<>all($2)", [req.user.id, trips.map(t => t.id)]);
    for (const t of trips) await q.query("insert into itineraries(user_id,id,data) values($1,$2,$3) on conflict(user_id,id) do update set data=$3,updated_at=now() where itineraries.data<>$3", [req.user.id, t.id, JSON.stringify(t)]);
  });
  res.json({ ok: true });
});
const own = async req => { const b = await db.one("select * from bookings where ref=$1 and user_id=$2", [req.params.ref, req.user.id]); if (!b) throw missing("We couldn't find that booking in your account."); return b; };
mine.get("/bookings", async (req, res) => res.json({ bookings: await db.all("select ref,title,status,start_date,end_date,case when status='requested' then 0 else price_cents end price_cents from bookings where user_id=$1 order by created_at desc", [req.user.id]) }));
mine.post("/bookings", slow(20, 60), async (req, res) => { const i = check("bookingRequest", req.body); if (i.start_date < today()) throw bad("Choose a leaving date that hasn't passed."); res.status(201).json({ ref: (await B.request(req.user, i, req)).ref }); });
mine.get("/bookings/:ref", async (req, res) => { const b = await own(req); res.json({ booking: await B.details(b, false), cards: stripeReady(), instructions: (await db.one("select value from settings where key='payment_instructions'"))?.value || "" }); });
mine.post("/bookings/:ref/accept", async (req, res) => { await B.accept((await own(req)).id, req); res.json({ ok: true }); });
mine.post("/bookings/:ref/cancel", async (req, res) => { const { reason } = check("reason", req.body); res.json({ result: await B.customerCancel((await own(req)).id, reason, req) }); });
mine.post("/bookings/:ref/pay", slow(20, 60), async (req, res) => res.json({ url: await checkout({ ...await own(req), email: req.user.email }) }));
router.use(mine);
