import test, { after } from "node:test";
import assert from "node:assert/strict";
import { base, booking, browser, db, itinerary, mail, mails, person, sendQueued, stop, today } from "./helper.js";
after(stop);
const admin = await person("admin"), agent = await person("agent"), accountant = await person("accountant");
const linkIn = (to, word) => mails.findLast(m => m.to === to && m.text.includes(word))?.text.match(new RegExp(`#${word}-([\\w-]+)`))[1];

test("a customer can register, confirm their email and sign in", async () => {
  const b = browser(), me = { name: "Dana Reyes", email: "dana@example.com", password: "a long password" };
  assert.equal((await b.post("/register", me)).status, 200); await sendQueued();
  assert.equal((await b.post("/login", me)).status, 403, "not before confirming");
  const token = linkIn("dana@example.com", "verify");
  assert.equal((await b.post("/verify", { token, password: "a stranger's guess" })).status, 400, "the link alone isn't enough");
  assert.equal((await b.post("/verify", { token, password: me.password })).status, 200);
  assert.equal((await b.get("/me")).data.user.email, me.email, "signed in at once");
  assert.equal((await b.post("/verify", { token, password: me.password })).status, 400, "a link works once");
  assert.equal((await b.post("/login", me)).status, 200);
  assert.equal((await b.get("/me")).data.user.name, "Dana Reyes");
  assert.equal((await db.one("select password_hash h from users where email='dana@example.com'")).h.includes("a long password"), false);
});
test("registering a used email doesn't reveal it, and doesn't change the account", async () => {
  const before = await db.one("select * from users where email='dana@example.com'");
  const r = await browser().post("/register", { name: "Someone", email: "dana@example.com", password: "another password" });
  assert.deepEqual([r.status, r.data], [200, { ok: true }]);
  assert.deepEqual(await db.one("select * from users where email='dana@example.com'"), before);
});
test("password reset works once and signs out old sessions", async () => {
  const old = browser(); await old.post("/login", { email: "dana@example.com", password: "a long password" });
  await browser().post("/forgot", { email: "dana@example.com" }); assert.equal((await browser().post("/forgot", { email: "nobody@example.com" })).status, 200); await sendQueued();
  const token = linkIn("dana@example.com", "reset");
  assert.equal((await browser().post("/reset", { token, password: "short" })).status, 400);
  assert.equal((await browser().post("/reset", { token, password: "brand new password" })).status, 200);
  assert.equal((await browser().post("/reset", { token, password: "brand new password" })).status, 400);
  assert.equal((await old.get("/me")).data.user, null);
  assert.equal((await browser().post("/login", { email: "dana@example.com", password: "a long password" })).status, 401);
});
test("eight wrong passwords lock the account for a while", async () => {
  await person("customer", "lock@example.com"); const { signIn } = await import("../auth.js");
  for (let i = 0; i < 8; i++) await assert.rejects(signIn("lock@example.com", "wrong"), { status: 401 });
  await assert.rejects(signIn("lock@example.com", "correct horse battery"), { status: 429 });
});
test("each role reaches only its own pages", async () => {
  const customer = await person("customer", "c1@example.com"), r = `?from=${today}&to=${today}`;
  for (const p of ["/admin/me", `/admin/dashboard${r}`, "/admin/bookings", "/admin/backups"]) { assert.equal((await customer.get(p)).status, 403, p); assert.equal((await browser().get(p)).status, 401, p); }
  const table = [["/admin/bookings", 200, 200], [`/admin/expenses${r}`, 403, 200], [`/admin/journals${r}`, 403, 200], ["/admin/emails", 200, 403], ["/admin/backups", 403, 403], ["/admin/team", 403, 403], ["/admin/activity", 403, 403]];
  for (const [p, a, c] of table) { assert.equal((await agent.get(p)).status, a, "agent " + p); assert.equal((await accountant.get(p)).status, c, "accountant " + p); assert.equal((await admin.get(p)).status, 200, "admin " + p); }
  assert.equal((await agent.get(`/admin/dashboard${r}`)).data.money, undefined);
  assert.equal((await agent.post("/admin/backups")).status, 403);
  assert.equal((await accountant.put("/admin/books-closed", { through: "2020-01-01" })).status, 403);
});
test("customers can't see or change each other's bookings", async () => {
  const one = await person("customer", "one@example.com"), two = await person("customer", "two@example.com"), b = await booking(one, admin, "quoted");
  assert.equal((await one.get("/bookings/" + b.ref)).status, 200);
  for (const [m, p] of [["get", ""], ["post", "/accept"], ["post", "/pay"]]) assert.equal((await two[m](`/bookings/${b.ref}${p}`)).status, 404);
  assert.equal((await two.post(`/bookings/${b.ref}/cancel`, { reason: "x" })).status, 404);
  const seen = JSON.stringify((await one.get("/bookings/" + b.ref)).data);
  assert.doesNotMatch(seen, /cost_cents|supplier_id/); assert.doesNotMatch(seen, /ABC123/, "no reference before confirmation");
});
test("changes from another website are blocked", async () => {
  assert.equal((await admin.post("/admin/backups", {}, { Origin: "https://evil.example" })).status, 403);
  assert.equal((await admin.post("/logout", {}, { Origin: "null" })).status, 403);
});
test("bad input is refused with a clear message", async () => {
  const c = await person("customer", "bad@example.com"), good = { title: "T", itinerary, start_date: today, end_date: today, travellers: 2, estimate_cents: 1 };
  for (const x of [{ travellers: 0 }, { travellers: 1.5 }, { title: "" }, { start_date: "2027-02-30" }, { end_date: "2001-01-01" }, { estimate_cents: -1 }, { phone: "<script>" }, { itinerary: {} }]) { const r = await c.post("/bookings", { ...good, ...x }); assert.equal(r.status, 400, JSON.stringify(x)); assert.ok(r.data.error.length > 5); }
  assert.equal((await admin.get("/admin/bookings/not-an-id")).status, 404);
  assert.equal((await admin.get("/admin/bookings?q=%27;drop%20table%20users;--")).status, 200);
});
test("personal details are encrypted in the database", async () => {
  const c = await person("customer", "enc@example.com"), b = await booking(c, admin, "requested"), row = await db.one("select b.notes_enc,u.phone_enc from bookings b join users u on u.id=b.user_id where b.id=$1", [b.id]);
  assert.ok(row.notes_enc && !row.notes_enc.includes("Quiet")); assert.ok(row.phone_enc && !row.phone_enc.includes("721"));
  const d = (await admin.get("/admin/bookings/" + b.id)).data.booking; assert.equal(d.notes, "Quiet room"); assert.equal(d.phone, "+1 721 555 0100");
});
test("only public files are served, and the site still loads", async () => {
  for (const p of ["/package.json", "/server/config.js", "/.env", "/.git/config", "/css/../package.json", "/js/%2e%2e/package.json", "/docs/BUSINESS-SYSTEM.md"]) assert.equal((await fetch(base + p)).status, 404, p);
  for (const p of ["/", "/js/app.js", "/css/site.css", "/photos/japan.jpg", "/admin/"]) assert.equal((await fetch(base + p)).status, 200, p);
  assert.match(await (await fetch(base + "/js/server.js")).text(), /on:true/);
  assert.match((await fetch(base)).headers.get("content-security-policy"), /script-src 'self'/);
});
test("trips follow the customer's account", async () => {
  const c = await person("customer", "trips@example.com"), t = { id: "t1", name: "Trip", stops: [] };
  assert.equal((await c.put("/itineraries", { trips: [t, { ...t, id: "t2" }] })).status, 200); await c.put("/itineraries", { trips: [{ ...t, name: "New" }] });
  assert.deepEqual((await c.get("/itineraries")).data.trips, [{ ...t, name: "New" }]);
});
test("the last administrator can't be removed, and access changes are logged for good", async () => {
  const { id } = await db.one("select id from users where email='admin@example.com'");
  assert.equal((await admin.put("/admin/users/" + id, { role: "agent", disabled: false })).status, 409);
  const u = await db.one("select id from users where email='agent@example.com'"); assert.equal((await admin.put("/admin/users/" + u.id, { role: "agent", disabled: true })).status, 200);
  assert.equal((await agent.get("/admin/me")).status, 401);
  assert.ok(await db.one("select 1 from activity_log where action='Account access changed' and actor='admin@example.com'"));
  await assert.rejects(db.query("delete from activity_log")); await assert.rejects(db.query("update activity_log set actor='x'"));
});
test("a staff invitation lets someone choose a password", async () => {
  assert.equal((await admin.post("/admin/team", { name: "Sam", email: "sam@example.com", role: "accountant" })).status, 200); await sendQueued();
  assert.equal((await browser().post("/reset", { token: linkIn("sam@example.com", "reset"), password: "sams own password" })).status, 200);
  const s = browser(); assert.equal((await s.post("/login", { email: "sam@example.com", password: "sams own password" })).status, 200); assert.equal((await s.get("/admin/me")).data.role, "accountant");
  assert.equal((await admin.post("/admin/team", { name: "Admin", email: "admin@example.com", role: "agent" })).status, 409);
});
test("email wording can be changed, is escaped, and failed emails are retried", async () => {
  const c = await person("customer", "mail@example.com");
  assert.equal((await admin.put("/admin/templates/verify", { subject: "Hi", body: "No link" })).status, 400);
  assert.equal((await admin.put("/admin/templates/booking_requested", { subject: "Got {{booking_ref}}", body: "Hello {{oops}}" })).status, 400);
  assert.equal((await admin.put("/admin/templates/booking_requested", { subject: "Got {{booking_ref}}", body: "Hello {{customer_name}}, <b>thanks</b>" })).status, 200);
  await db.query("update users set name='<img src=x>' where email='mail@example.com'"); mail.broken = true; const b = await booking(c, admin, "requested"); await sendQueued();
  let m = await db.one("select * from emails where to_addr='mail@example.com' order by id desc limit 1"); assert.equal(m.status, "queued"); assert.equal(m.attempts, 1); assert.match(m.error, /mailbox/); assert.ok(m.next_try_at > new Date());
  mail.broken = false; await db.query("update emails set next_try_at=now() where id=$1", [m.id]); await sendQueued();
  m = await db.one("select status from emails where id=$1", [m.id]); assert.equal(m.status, "sent");
  const got = mails.findLast(x => x.to === "mail@example.com"); assert.match(got.raw, new RegExp("Subject: Got " + b.ref)); assert.doesNotMatch(got.raw.split("text/html")[1], /<img|<b>thanks/);
  assert.equal((await admin.del("/admin/templates/booking_requested")).status, 200);
});
