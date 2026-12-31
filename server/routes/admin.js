// The staff side. Every route names the permission it needs.
import express from "express";
import { db, tx } from "../db.js";
import { config, emailReady, stripeReady, today } from "../config.js";
import { check, rules } from "../check.js";
import { CAN, allowed, can, isStaff, issueToken } from "../auth.js";
import { checkPassword, open, openBytes, seal, sealBytes } from "../crypto.js";
import { record } from "../activity.js";
import * as B from "../bookings.js";
import * as L from "../ledger.js";
import * as Backup from "../backup.js";
import { refund } from "../payments.js";
import { queue, render, sendQueued, template } from "../email.js";
import { EXAMPLE, TEMPLATES } from "../templates.js";
import { report, toCsv, toPdf } from "../reports.js";
import { bad, conflict, missing, Problem } from "../errors.js";

export const router = express.Router();
const { A } = L, PAY = { bank: A.bank, cash: A.cash };
const uid = v => { if (!rules.uuid.safeParse(v).success) throw missing(); return v; }, num = v => { const r = rules.id.safeParse(v); if (!r.success) throw missing(); return r.data; };
const okay = res => res.json({ ok: true });
const range = q => check("range", { from: q.from, to: q.to });
router.use((req, res, next) => { if (!req.user) throw new Problem(401, "Please sign in first."); if (!isStaff(req.user)) throw new Problem(403, "This area is for staff only."); next(); });

router.get("/me", (req, res) => res.json({ name: req.user.name, email: req.user.email, role: req.user.role, can: Object.keys(CAN).filter(k => allowed(req.user, k)), business: config.business, today: today(), setup: { email: emailReady(), cards: stripeReady(), cloudBackup: config.s3.on } }));

router.get("/dashboard", can("dashboard"), async (req, res) => {
  const { from, to } = range(req.query), money = allowed(req.user, "finance");
  const counts = await db.one(`select (select count(*) from users where role='customer' and email_verified_at is not null) customers, count(*) total, count(*) filter(where status in('requested','quoted')) pending, count(*) filter(where status='confirmed') confirmed, count(*) filter(where status='completed') completed, count(*) filter(where status='cancelled') cancelled,
    count(*) filter(where status='requested') to_quote, count(*) filter(where status='quoted' and accepted_at is not null) to_confirm, count(*) filter(where status='confirmed' and end_date<=$1) to_complete, count(*) filter(where cancel_requested_at is not null and status not in('cancelled','completed')) to_cancel from bookings`, [today()]);
  const out = { counts, activity: await db.all("select at,actor,action,entity_id from activity_log where action in('Customer registered','Trip requested','Quote accepted','Customer asked to cancel','Password changed') and (actor_id is null or actor_id in(select id from users where role='customer')) order by at desc limit 8"), backup: await Backup.status() };
  if (money) {
    const pl = await L.profitAndLoss(from, to), books = await L.checkBooks();
    out.money = { revenue: pl.totalRevenue, costs: pl.totalCosts, expenses: pl.totalExpenses, net: pl.netProfit, gross: pl.grossProfit };
    out.booksOk = books.ok; out.monthly = await L.monthly(+to.slice(0, 4));
    out.recent = await db.all("select j.id,j.entry_date,j.memo,(select sum(debit)::bigint from journal_lines where journal_id=j.id) amount from journals j order by j.id desc limit 8");
  }
  res.json(out);
});

// Bookings
router.get("/bookings", can("viewBookings"), async (req, res) => {
  const s = ["requested", "quoted", "confirmed", "completed", "cancelled"].includes(req.query.status) ? req.query.status : null, find = String(req.query.q || "").slice(0, 80), page = Math.max(0, parseInt(req.query.page) || 0);
  res.json({ bookings: await db.all(`select b.id,b.ref,b.title,b.status,b.start_date,b.end_date,b.price_cents,b.accepted_at,b.cancel_requested_at,b.created_at,u.name customer,u.email from bookings b join users u on u.id=b.user_id where ($1::text is null or b.status=$1) and ($2='' or strpos(lower(b.ref||' '||b.title||' '||u.name||' '||u.email),lower($2))>0) order by b.created_at desc limit 51 offset $3`, [s, find, page * 50]) });
});
router.get("/bookings/:id", can("viewBookings"), async (req, res) => { const b = await db.one("select b.*,u.email,u.name customer_name,u.phone_enc from bookings b join users u on u.id=b.user_id where b.id=$1", [uid(req.params.id)]); if (!b) throw missing("That booking doesn't exist."); res.json({ booking: await B.details(b, true) }); });
router.put("/bookings/:id/items", can("bookings"), async (req, res) => { await B.setItems(uid(req.params.id), check("items", req.body).items, req); okay(res); });
for (const [name, fn] of Object.entries({ quote: B.quote, accept: B.accept, confirm: B.confirm, complete: B.complete, itinerary: B.resendItinerary })) router.post(`/bookings/:id/${name}`, can("bookings"), async (req, res) => { await fn(uid(req.params.id), req); okay(res); });
router.post("/bookings/:id/cancel", can("bookings"), async (req, res) => { await B.cancel(uid(req.params.id), check("cancel", req.body), req); okay(res); });
router.post("/bookings/:id/update", can("bookings"), async (req, res) => { await B.sendUpdate(uid(req.params.id), check("update", req.body), req); okay(res); });
router.post("/bookings/:id/payments", can("payments"), async (req, res) => { const i = check("payment", req.body), id = uid(req.params.id); if (i.date > today()) throw bad("The payment date can't be in the future."); await tx(q => B.addPayment(q, id, i, req)); okay(res); });
router.post("/bookings/:id/refunds", can("payments"), async (req, res) => res.json({ status: await refund({ bookingId: uid(req.params.id), ...check("refund", req.body) }, req) }));
router.post("/payments/:id/void", can("payments"), async (req, res) => { await B.voidPayment(num(req.params.id), check("reason", req.body).reason, req); okay(res); });

router.get("/customers", can("customers"), async (req, res) => res.json({ customers: await db.all("select u.id,u.name,u.email,u.email_verified_at,u.created_at,u.last_login_at,u.disabled,(select count(*) from bookings b where b.user_id=u.id) bookings,(select coalesce(sum(amount_cents),0)::bigint from payments p join bookings b on b.id=p.booking_id where b.user_id=u.id and p.voided_at is null) paid from users u where role='customer' and ($1='' or strpos(lower(name||' '||email),lower($1))>0) order by created_at desc limit 200", [String(req.query.q || "").slice(0, 80)]) }));

// Suppliers
router.get("/suppliers", can("suppliers"), async (req, res) => {
  const money = allowed(req.user, "finance"), rows = await db.all("select s.*,(select coalesce(sum(credit-debit),0)::bigint from journal_lines l where l.supplier_id=s.id and account_code='2000') owed from suppliers s order by active desc,name");
  res.json({ suppliers: rows.map(({ bank_details_enc, owed, ...s }) => money ? { ...s, owed, bank_details: open(bank_details_enc) } : s) });
});
const supplier = async (req, id) => {
  const i = check("supplier", req.body), bank = allowed(req.user, "finance") && i.bank_details !== undefined;
  try {
    if (id) await db.query(`update suppliers set name=$2,kind=$3,email=$4,active=$5${bank ? ",bank_details_enc=$6" : ""} where id=$1`, [id, i.name, i.kind, i.email, i.active, ...(bank ? [seal(i.bank_details)] : [])]);
    else id = (await db.one("insert into suppliers(name,kind,email,bank_details_enc) values($1,$2,$3,$4) returning id", [i.name, i.kind, i.email, bank ? seal(i.bank_details) : null])).id;
  } catch (e) { if (e.code === "23505") throw conflict("There's already a supplier with that name."); throw e; }
  await record(req, "Supplier saved", id, { name: i.name, bankDetailsChanged: bank });
  return id;
};
router.post("/suppliers", can("suppliers"), async (req, res) => res.status(201).json({ id: await supplier(req) }));
router.put("/suppliers/:id", can("suppliers"), async (req, res) => { await supplier(req, uid(req.params.id)); okay(res); });
router.get("/supplier-payments", can("finance"), async (req, res) => res.json({ payments: await db.all("select p.*,s.name supplier from supplier_payments p join suppliers s on s.id=p.supplier_id order by p.id desc limit 200") }));
router.post("/supplier-payments", can("finance"), async (req, res) => {
  const i = check("supplierPayment", req.body);
  if (i.date > today()) throw bad("The payment date can't be in the future.");
  await tx(async q => {
    const s = await q.one("select * from suppliers where id=$1 for update", [i.supplier_id]); if (!s) throw missing("Choose a supplier.");
    const owed = await L.balanceOf(q, A.suppliers, { supplier: s.id }), max = i.direction === "paid" ? owed : -owed;
    if (i.amount > max) throw bad(max > 0 ? `The most you can record is ${(max / 100).toFixed(2)} USD.` : i.direction === "paid" ? "Nothing is owed to this supplier. Costs are owed once a booking is confirmed." : "This supplier doesn't owe you a refund.");
    const p = await q.one("insert into supplier_payments(supplier_id,direction,amount_cents,paid_from,paid_on,reference,created_by) values($1,$2,$3,$4,$5,$6,$7) returning id", [s.id, i.direction, i.amount, PAY[i.from], i.date, i.reference, req.user.id]);
    const x = { supplier: s.id }, out = i.direction === "paid";
    await L.post(q, { date: i.date, memo: out ? `Paid ${s.name}` : `Refund from ${s.name}`, source: "supplier_payment", sourceId: p.id, by: req.user.id, lines: out ? [[A.suppliers, i.amount, 0, x], [PAY[i.from], 0, i.amount]] : [[PAY[i.from], i.amount, 0], [A.suppliers, 0, i.amount, x]] });
    await record(req, out ? "Supplier paid" : "Supplier refund received", p.id, { supplier: s.name, amount: i.amount }, q);
  });
  okay(res);
});

// Expenses
router.get("/expenses", can("finance"), async (req, res) => {
  const { from, to } = range(req.query);
  res.json({ expenses: await db.all("select e.*,c.name category,s.name supplier,(select coalesce(json_agg(json_build_object('id',f.id,'name',f.name) order by f.created_at),'[]') from files f where f.expense_id=e.id) files from expenses e join expense_categories c on c.id=e.category_id left join suppliers s on s.id=e.supplier_id where e.expense_date between $1 and $2 order by e.expense_date desc,e.id desc limit 1000", [from, to]),
    categories: await db.all("select c.*,a.name account from expense_categories c join accounts a on a.code=c.account_code where c.active order by c.name"),
    byCategory: await db.all("select c.name,sum(e.amount_cents)::bigint amount from expenses e join expense_categories c on c.id=e.category_id where e.status<>'void' and e.expense_date between $1 and $2 group by c.name order by 2 desc", [from, to]),
    byMonth: await db.all("select to_char(expense_date,'YYYY-MM') as name,sum(amount_cents)::bigint amount from expenses where status<>'void' and expense_date between $1 and $2 group by 1 order by 1", [from, to]) });
});
router.post("/expenses", can("finance"), async (req, res) => {
  const i = check("expense", req.body);
  if (i.paid && !i.from) throw bad("Choose where the money came from.");
  if (i.date > today()) throw bad("The expense date can't be in the future.");
  const id = await tx(async q => {
    const c = await q.one("select * from expense_categories where id=$1 and active", [i.category_id]); if (!c) throw bad("Choose a category.");
    const e = await q.one("insert into expenses(category_id,supplier_id,description,amount_cents,expense_date,status,paid_on,paid_from,created_by) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id", [c.id, i.supplier_id, i.description, i.amount, i.date, i.paid ? "paid" : "unpaid", i.paid ? i.date : null, i.paid ? PAY[i.from] : null, req.user.id]);
    await L.post(q, { date: i.date, memo: `${c.name}: ${i.description}`, source: "expense", sourceId: e.id, by: req.user.id, lines: [[c.account_code, i.amount, 0], [i.paid ? PAY[i.from] : A.bills, 0, i.amount]] });
    await record(req, "Expense added", e.id, { description: i.description, amount: i.amount }, q);
    return e.id;
  });
  res.status(201).json({ id });
});
const lockExpense = async (q, id) => { const e = await q.one("select * from expenses where id=$1 for update", [id]); if (!e) throw missing("That expense doesn't exist."); return e; };
router.post("/expenses/:id/pay", can("finance"), async (req, res) => {
  const i = check("payExpense", req.body), id = num(req.params.id);
  if (i.date > today()) throw bad("The payment date can't be in the future.");
  await tx(async q => {
    const e = await lockExpense(q, id); if (e.status !== "unpaid") throw conflict("This expense isn't waiting for payment."); if (i.date < e.expense_date) throw bad("The payment date can't be before the expense date.");
    await q.query("update expenses set status='paid',paid_on=$2,paid_from=$3 where id=$1", [id, i.date, PAY[i.from]]);
    await L.post(q, { date: i.date, memo: `Bill paid: ${e.description}`, source: "expense", sourceId: id, by: req.user.id, lines: [[A.bills, e.amount_cents, 0], [PAY[i.from], 0, e.amount_cents]] });
    await record(req, "Bill paid", id, { amount: e.amount_cents }, q);
  });
  okay(res);
});
router.post("/expenses/:id/void", can("finance"), async (req, res) => {
  const { reason } = check("reason", req.body), id = num(req.params.id);
  await tx(async q => {
    const e = await lockExpense(q, id); if (e.status === "void") throw conflict("This expense was already removed.");
    for (const j of await q.all("select id from journals j where source='expense' and source_id=$1 and reverses is null and not exists(select 1 from journals r where r.reverses=j.id) order by id", [String(id)])) await L.reverse(q, j.id, { by: req.user.id, memo: `Expense ${id} removed: ${reason}` });
    await q.query("update expenses set status='void' where id=$1", [id]);
    await record(req, "Expense removed", id, { reason }, q);
  });
  okay(res);
});
const KIND = [["application/pdf", b => b.subarray(0, 5).toString() === "%PDF-"], ["image/png", b => b.readUInt32BE(0) === 0x89504e47], ["image/jpeg", b => b.readUIntBE(0, 3) === 0xffd8ff], ["image/webp", b => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP"]];
router.post("/expenses/:id/files", can("finance"), express.raw({ type: () => true, limit: "8mb" }), async (req, res) => {
  const id = num(req.params.id), b = req.body;
  // The type comes from the file's own first bytes, not from its name
  const kind = Buffer.isBuffer(b) && b.length > 12 && KIND.find(([, test]) => test(b)); if (!kind) throw bad("Receipts can be PDF, PNG, JPEG or WebP files up to 8 MB.");
  const name = String(req.query.name || "receipt").replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(0, 120);
  await tx(async q => { const e = await lockExpense(q, id); if (e.status === "void") throw conflict("This expense was removed."); await q.query("insert into files(expense_id,name,mime,size,data_enc,uploaded_by) values($1,$2,$3,$4,$5,$6)", [id, name, kind[0], b.length, sealBytes(b), req.user.id]); await record(req, "Receipt added", id, { name }, q); });
  res.status(201).json({ ok: true });
});
router.get("/files/:id", can("finance"), async (req, res) => { const f = await db.one("select * from files where id=$1", [uid(req.params.id)]); if (!f) throw missing(); res.set({ "Content-Type": f.mime, "Content-Security-Policy": "sandbox" }).attachment(f.name).type(f.mime).send(openBytes(f.data_enc)); });
router.post("/expense-categories", can("finance"), async (req, res) => {
  const i = check("category", req.body), a = await db.one("select type from accounts where code=$1", [i.account_code]);
  if (!a || !["cost", "expense"].includes(a.type)) throw bad("Choose a cost or expense account.");
  await db.query("insert into expense_categories(name,account_code) values($1,$2) on conflict(name) do update set active=true,account_code=$2", [i.name, i.account_code]); await record(req, "Expense category saved", i.name); okay(res);
});

// Books
router.get("/accounts", can("finance"), async (req, res) => res.json({ accounts: await db.all("select * from accounts where active order by code"), closed: (await db.one("select value from settings where key='books_closed_through'"))?.value || null }));
router.get("/journals", can("finance"), async (req, res) => {
  const { from, to } = range(req.query), page = Math.max(0, parseInt(req.query.page) || 0);
  res.json({ journals: await db.all("select j.*,u.email by_email,exists(select 1 from journals r where r.reverses=j.id) reversed,(select json_agg(json_build_object('code',l.account_code,'name',a.name,'debit',l.debit,'credit',l.credit) order by l.id) from journal_lines l join accounts a on a.code=l.account_code where l.journal_id=j.id) lines from journals j left join users u on u.id=j.created_by where j.entry_date between $1 and $2 order by j.entry_date desc,j.id desc limit 51 offset $3", [from, to, page * 50]) });
});
router.post("/journals", can("finance"), async (req, res) => {
  const i = check("journal", req.body);
  const id = await tx(async q => {
    for (const l of i.lines) { const a = await q.one("select * from accounts where code=$1 and active", [l.account]); if (!a) throw bad(`Account ${l.account} doesn't exist.`); if (a.control) throw bad(`"${a.name}" is kept by bookings and bills, so it can't be changed by hand.`); if (l.debit && l.credit) throw bad("Each line is either a debit or a credit, not both."); }
    const id = await L.post(q, { date: i.date, memo: i.memo, source: "manual", by: req.user.id, lines: i.lines.map(l => [l.account, l.debit, l.credit]) });
    await record(req, "Journal entry added", id, { memo: i.memo }, q); return id;
  });
  res.status(201).json({ id });
});
router.post("/journals/:id/reverse", can("finance"), async (req, res) => {
  const id = num(req.params.id);
  await tx(async q => { const j = await q.one("select source from journals where id=$1 for update", [id]); if (j && j.source !== "manual") throw conflict("Undo this from the booking, payment or expense it came from."); await L.reverse(q, id, { by: req.user.id }); await record(req, "Journal entry reversed", id, null, q); });
  okay(res);
});
router.get("/books-check", can("finance"), async (req, res) => res.json(await L.checkBooks()));
router.put("/books-closed", can("admin"), async (req, res) => {
  const { through } = check("closeBooks", req.body); if (through && through >= today()) throw bad("Only past days can be closed.");
  if (through) await db.query("insert into settings values('books_closed_through',$1) on conflict(key) do update set value=$1", [through]); else await db.query("delete from settings where key='books_closed_through'");
  await record(req, "Books closed through", through || "reopened"); okay(res);
});
router.get("/reports/:name", can("finance"), async (req, res) => {
  const [, name, ext] = req.params.name.match(/^([a-z-]+?)(?:\.(csv|pdf))?$/) || []; const r = await report(name, req.query);
  if (!ext) return res.json(r);
  await record(req, "Report downloaded", `${name}.${ext}`, { from: req.query.from, to: req.query.to });
  res.attachment(`${name}-${req.query.to || today()}.${ext}`).type(ext === "csv" ? "text/csv; charset=utf-8" : "application/pdf").send(ext === "csv" ? toCsv(r) : await toPdf(r));
});

// Emails
router.get("/emails", can("emails"), async (req, res) => res.json({ ready: emailReady(), emails: await db.all("select id,template,to_addr,subject,status,attempts,error,created_at,sent_at from emails order by id desc limit 200"), templates: await Promise.all(Object.keys(TEMPLATES).map(k => template(k))) }));
router.post("/emails/:id/retry", can("emails"), async (req, res) => {
  const m = await db.one("update emails set status='queued',attempts=0,next_try_at=now(),created_at=now(),error=null where id=$1 and status='failed' and template not in('verify','reset','staff_invite','already_registered') returning id", [num(req.params.id)]);
  if (!m) throw conflict("This email can't be sent again. Sign-in links expire, so the person needs to ask for a new one."); await record(req, "Email sent again", m.id); sendQueued().catch(() => {}); okay(res);
});
const known = k => { if (!Object.hasOwn(TEMPLATES, k)) throw missing("There's no email with that name."); return k; };
router.post("/templates/:key/preview", can("emails"), async (req, res) => { known(req.params.key); res.json(await render(req.params.key, EXAMPLE, check("template", req.body))); });
router.post("/templates/:key/test", can("admin"), async (req, res) => { if (!emailReady()) throw new Problem(503, "Email isn't set up yet, so a test can't be sent."); await queue(known(req.params.key), req.user.email, EXAMPLE); await sendQueued(); await record(req, "Test email sent", req.params.key); okay(res); });
router.put("/templates/:key", can("admin"), async (req, res) => {
  const k = known(req.params.key), i = check("template", req.body), t = TEMPLATES[k], used = [...(i.subject + i.body).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map(m => m[1]), odd = used.find(v => ![...t.vars, "business_name", "site_url"].includes(v));
  if (odd) throw bad(`{{${odd}}} isn't available in this email.`); if (t.vars.includes("link") && !used.includes("link")) throw bad("This email needs {{link}}, or people can't finish the step.");
  await db.query("insert into email_templates(key,subject,body) values($1,$2,$3) on conflict(key) do update set subject=$2,body=$3,updated_at=now()", [k, i.subject, i.body]); await record(req, "Email wording changed", k); okay(res);
});
router.delete("/templates/:key", can("admin"), async (req, res) => { await db.query("delete from email_templates where key=$1", [known(req.params.key)]); await record(req, "Email wording reset", req.params.key); okay(res); });

// Backups
const reauth = async req => { const { password } = check("confirmPassword", req.body), u = await db.one("select password_hash from users where id=$1", [req.user.id]); if (!await checkPassword(password, u.password_hash)) { await record(req, "Wrong password for a protected action"); throw new Problem(403, "That password isn't right."); } };
router.get("/backups", can("admin"), async (req, res) => res.json({ status: await Backup.status(), keepDays: config.backupKeepDays, backups: await db.all("select * from backups order by started_at desc limit 100") }));
router.post("/backups", can("admin"), async (req, res) => { try { res.status(201).json({ backup: await Backup.makeBackup("manual", req) }); } catch (e) { if (e instanceof Problem) throw e; throw new Problem(502, "The backup failed: " + e.message); } });
router.post("/backups/find", can("admin"), async (req, res) => { const found = await Backup.findBackups(); await record(req, "Looked for backups in storage", null, { found }); res.json({ found }); });
router.get("/backups/:id/file", can("admin"), async (req, res) => { const { b, buf } = await Backup.load(uid(req.params.id)); await record(req, "Backup downloaded", b.id); res.attachment(b.file).type("application/octet-stream").send(buf); });
router.post("/backups/:id/restore", can("admin"), async (req, res) => { await reauth(req); res.json(await Backup.restore(uid(req.params.id), req)); });

// Team, settings and activity
router.get("/team", can("admin"), async (req, res) => res.json({ team: await db.all("select id,name,email,role,disabled,last_login_at,password_hash is not null active from users where role<>'customer' order by name"), instructions: (await db.one("select value from settings where key='payment_instructions'"))?.value || "" }));
router.post("/team", can("admin"), async (req, res) => {
  const i = check("staff", req.body); if (!emailReady()) throw new Problem(503, "Set up email first, so the invitation can be sent.");
  await tx(async q => {
    if (await q.one("select 1 from users where email=$1 and (role<>'customer' or disabled)", [i.email])) throw conflict("This person is already on the team or their account is switched off. Change it in the list instead.");
    const u = await q.one("insert into users(email,name,role) values($1,$2,$3) on conflict(email) do update set role=$3 returning id", [i.email, i.name, i.role]);
    await q.query("delete from sessions where user_id=$1", [u.id]);
    await queue("staff_invite", i.email, { customer_name: i.name, role: i.role, link: `${config.appUrl}/#reset-${await issueToken(q, u.id, "reset", 48)}` }, q);
    await record(req, "Staff invited", i.email, { role: i.role }, q);
  });
  okay(res);
});
router.put("/users/:id", can("admin"), async (req, res) => {
  const i = check("user", req.body), id = uid(req.params.id);
  await tx(async q => {
    await q.query("select 1 from users where role='admin' order by id for update");
    const u = await q.one("select * from users where id=$1", [id]); if (!u) throw missing("That account doesn't exist.");
    if (u.role === "admin" && (i.role !== "admin" || i.disabled) && (await q.one("select count(*) n from users where role='admin' and not disabled and id<>$1", [id])).n === 0) throw conflict("This is the only administrator, so it has to stay one.");
    await q.query("update users set role=$2,disabled=$3 where id=$1", [id, i.role, i.disabled]); await q.query("delete from sessions where user_id=$1", [id]);
    await record(req, "Account access changed", u.email, { from: { role: u.role, disabled: u.disabled }, to: i }, q);
  });
  okay(res);
});
router.put("/settings", can("admin"), async (req, res) => { const i = check("settings", req.body); await db.query("insert into settings values('payment_instructions',$1) on conflict(key) do update set value=$1", [i.payment_instructions]); await record(req, "Payment instructions changed"); okay(res); });
router.get("/activity", can("admin"), async (req, res) => res.json({ activity: await db.all("select * from activity_log order by at desc limit 100 offset $1", [Math.max(0, parseInt(req.query.page) || 0) * 100]) }));
