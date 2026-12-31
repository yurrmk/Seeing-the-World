import test, { after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { A, addDays, balanceOf, balanceSheet, booking, checkBooks, db, mails, person, profitAndLoss, sendQueued, stop, stripe, stripeEvent, today, tx } from "./helper.js";
after(stop);
const admin = await person("admin"), cust = await person("customer", "pat@example.com");
const ok = r => { assert.ok(r.status < 300, JSON.stringify(r.data)); return r.data; }, look = async id => ok(await admin.get("/admin/bookings/" + id)).booking;
const bal = (code, x) => balanceOf(db, code, x), pay = (id, amount, more = {}) => admin.post(`/admin/bookings/${id}/payments`, { amount, method: "bank", date: today, ...more });
// After every test, the books must match the bookings, payments and bills
afterEach(async () => { const r = await checkBooks(); assert.ok(r.ok, JSON.stringify(r.checks.filter(c => !c.ok))); });

test("a booking runs from request to completed with the right books", async () => {
  const b = await booking(cust, admin, "accepted"), x = { booking: b.id };
  ok(await pay(b.id, 40000)); assert.equal(await bal(A.deposits, x), 40000);
  ok(await admin.post(`/admin/bookings/${b.id}/confirm`));
  assert.deepEqual([await bal(A.deposits, x), await bal(A.receivable, x), await bal(A.unearned, x), await bal(A.prepaid, x)], [0, 60000, 100000, 80000]);
  assert.equal((await profitAndLoss(null, today)).totalRevenue, 0, "no revenue before travel");
  assert.equal((await pay(b.id, 60001)).status, 400, "can't overpay"); ok(await pay(b.id, 60000)); assert.equal((await look(b.id)).totals.due, 0);
  ok(await admin.post(`/admin/bookings/${b.id}/complete`));
  const p = await profitAndLoss(null, today); assert.deepEqual([p.totalRevenue, p.totalCosts, p.grossProfit, p.netProfit], [100000, 80000, 20000, 20000]);
  assert.deepEqual(p.costs.map(c => [c.code, c.amount]), [["5000", 60000], ["5010", 20000]]);
  assert.equal(await bal(A.suppliers, { supplier: b.air }), 60000);
  assert.equal((await admin.post("/admin/supplier-payments", { supplier_id: b.air, direction: "paid", amount: 60001, from: "bank", date: today })).status, 400);
  ok(await admin.post("/admin/supplier-payments", { supplier_id: b.air, direction: "paid", amount: 60000, from: "bank", date: today })); assert.equal(await bal(A.bank), 40000);
  assert.equal((await admin.post(`/admin/bookings/${b.id}/complete`)).status, 409, "only once");
});
test("nothing is confirmed without acceptance and real supplier references", async () => {
  const b = await booking(cust, admin, "quoted"); assert.equal((await admin.post(`/admin/bookings/${b.id}/confirm`)).status, 409);
  ok(await cust.post(`/bookings/${b.ref}/accept`)); const items = (await look(b.id)).items.map(({ kind, description, supplier_id, cost_cents, price_cents }) => ({ kind, description, supplier_id, supplier_ref: null, cost_cents, price_cents }));
  ok(await admin.put(`/admin/bookings/${b.id}/items`, { items })); const r = await admin.post(`/admin/bookings/${b.id}/confirm`); assert.equal(r.status, 400); assert.match(r.data.error, /reference/);
  items[0].price_cents++; ok(await admin.put(`/admin/bookings/${b.id}/items`, { items })); assert.equal((await look(b.id)).status, "requested", "a new price needs a new quote");
  const future = await booking(cust, admin, "confirmed", [addDays(5), addDays(8)]); assert.equal((await admin.post(`/admin/bookings/${future.id}/complete`)).status, 409, "not before the trip ends");
});
test("cancelling a paid booking keeps the fee, frees the rest and tracks supplier refunds", async () => {
  const b = await booking(cust, admin), x = { booking: b.id }; ok(await pay(b.id, 100000)); ok(await admin.post("/admin/supplier-payments", { supplier_id: b.hotel, direction: "paid", amount: 20000, from: "bank", date: today }));
  const items = (await look(b.id)).items, before = await profitAndLoss(null, today);
  assert.equal((await admin.post(`/admin/bookings/${b.id}/cancel`, { reason: "Ill", fee: 100001 })).status, 400);
  ok(await admin.post(`/admin/bookings/${b.id}/cancel`, { reason: "Ill", fee: 15000, itemCosts: { [items[0].id]: 10000, [items[1].id]: 0 } }));
  assert.deepEqual([await bal(A.deposits, x), await bal(A.receivable, x), await bal(A.unearned, x), await bal(A.prepaid, x), await bal(A.suppliers, { supplier: b.air }), await bal(A.suppliers, { supplier: b.hotel })], [85000, 0, 0, 0, 10000, -20000]);
  const p = await profitAndLoss(null, today); assert.equal(p.netProfit - before.netProfit, 5000);
  ok(await admin.post("/admin/supplier-payments", { supplier_id: b.hotel, direction: "refund", amount: 20000, from: "bank", date: today }));
  assert.equal((await admin.post(`/admin/bookings/${b.id}/refunds`, { amount: 85001, method: "bank", goodwill: false, reason: "r" })).status, 400);
  ok(await admin.post(`/admin/bookings/${b.id}/refunds`, { amount: 85000, method: "bank", goodwill: false, reason: "Cancelled trip" })); assert.equal((await look(b.id)).totals.refundable, 0);
  await sendQueued(); const m = mails.filter(m => m.to === "pat@example.com" && m.text.includes(b.ref)).map(m => m.raw.match(/^Subject: (.*)/m)[1]).join("|"); assert.match(m, /Confirmed.*Receipt.*Cancelled.*refunded/s);
});
test("cancelling a part-paid booking leaves the unpaid fee owed", async () => {
  const b = await booking(cust, admin), x = { booking: b.id }; ok(await pay(b.id, 10000)); ok(await admin.post(`/admin/bookings/${b.id}/cancel`, { reason: "r", fee: 25000 }));
  assert.deepEqual([await bal(A.receivable, x), await bal(A.deposits, x), (await look(b.id)).totals.due], [15000, 0, 15000]); ok(await pay(b.id, 15000));
});
test("customers cancel by themselves only while no money is involved", async () => {
  const a = await booking(cust, admin, "quoted"); assert.equal(ok(await cust.post(`/bookings/${a.ref}/cancel`, { reason: "Changed plans" })).result, "cancelled");
  const b = await booking(cust, admin); assert.equal(ok(await cust.post(`/bookings/${b.ref}/cancel`, { reason: "Ill" })).result, "requested"); assert.equal((await look(b.id)).status, "confirmed");
});
test("card payments are recorded once, with the fee, and only with a valid signature", async () => {
  const b = await booking(cust, admin, "quoted"), { url } = ok(await cust.post(`/bookings/${b.ref}/pay`)); assert.match(url, /checkout\.stripe/);
  const s = stripe.sessions.at(-1).params; assert.equal(s["line_items[0][price_data][unit_amount]"], "100000"); assert.equal(s["metadata[booking_id]"], b.id);
  const o = { id: "cs_1", payment_status: "paid", currency: "usd", amount_total: 100000, payment_intent: "pi_1", metadata: { booking_id: b.id } }, before = await bal(A.stripe);
  assert.equal((await admin.post("/stripe/webhook", { type: "checkout.session.completed", data: { object: o } })).status, 400);
  assert.equal((await stripeEvent("checkout.session.completed", { ...o, payment_status: "unpaid" })).status, 200); assert.equal((await look(b.id)).totals.paid, 0);
  const both = await Promise.all([1, 2, 3].map(() => stripeEvent("checkout.session.completed", o))); assert.ok(both.every(r => r.status === 200));
  const d = await look(b.id); assert.equal(d.totals.paid, 100000); assert.equal(d.payments.length, 1); assert.ok(d.accepted_at); assert.equal(await bal(A.stripe) - before, 100000 - 3230);
  // Refund by card
  const r = { amount: 30000, method: "stripe", paymentId: d.payments[0].id, goodwill: false, reason: "Cheaper room" }; assert.equal(ok(await admin.post(`/admin/bookings/${b.id}/refunds`, r)).status, "done"); assert.equal((await look(b.id)).totals.refunded, 30000);
  stripe.fail = "Charge disputed"; assert.equal((await admin.post(`/admin/bookings/${b.id}/refunds`, r)).status, 409); stripe.fail = ""; assert.equal((await look(b.id)).totals.refundable, 70000, "a refused refund frees the money again");
  // The bank returns the first refund later
  const re = [...stripe.refunds.values()].at(-1); await stripeEvent("refund.failed", { id: re.id, status: "failed", failure_reason: "expired_or_canceled_card", metadata: re.metadata }); await stripeEvent("refund.updated", { id: re.id, status: "failed", metadata: re.metadata }); assert.equal((await look(b.id)).totals.refundable, 100000);
});
test("two refunds at the same moment can't spend the same money", async () => {
  const b = await booking(cust, admin, "accepted"); ok(await pay(b.id, 50000)); const r = { amount: 50000, method: "bank", goodwill: false, reason: "r" };
  const out = await Promise.all([1, 2, 3, 4].map(() => admin.post(`/admin/bookings/${b.id}/refunds`, r))); assert.deepEqual(out.map(x => x.status).sort(), [200, 400, 400, 400]);
});
test("goodwill refunds lower revenue, and mistaken payments can be removed", async () => {
  const b = await booking(cust, admin); ok(await pay(b.id, 100000)); ok(await admin.post(`/admin/bookings/${b.id}/complete`)); const before = (await profitAndLoss(null, today)).totalRevenue;
  assert.equal((await admin.post(`/admin/bookings/${b.id}/refunds`, { amount: 5000, method: "bank", goodwill: false, reason: "Late bus" })).status, 400);
  ok(await admin.post(`/admin/bookings/${b.id}/refunds`, { amount: 5000, method: "bank", goodwill: true, reason: "Late bus" })); assert.equal((await profitAndLoss(null, today)).totalRevenue, before - 5000);
  const c = await booking(cust, admin); ok(await pay(c.id, 70000)); const id = (await look(c.id)).payments[0].id; ok(await admin.post(`/admin/payments/${id}/void`, { reason: "Typo" })); assert.equal((await look(c.id)).totals.due, 100000); assert.equal((await admin.post(`/admin/payments/${id}/void`, { reason: "Typo" })).status, 409);
});
test("expenses, bills, receipts and removals reach the books", async () => {
  const cats = ok(await admin.get(`/admin/expenses?from=${today}&to=${today}`)).categories, cat = n => cats.find(c => c.name === n).id, before = await profitAndLoss(null, today), bank = await bal(A.bank);
  const a = ok(await admin.post("/admin/expenses", { category_id: cat("Marketing"), description: "Ads", amount: 12345, date: today, paid: true, from: "bank" })), b = ok(await admin.post("/admin/expenses", { category_id: cat("Staff"), description: "Wages", amount: 50000, date: today, paid: false }));
  assert.equal(await bal(A.bills), 50000); assert.equal((await profitAndLoss(null, today)).netProfit, before.netProfit - 62345); ok(await admin.post(`/admin/expenses/${b.id}/pay`, { from: "bank", date: today })); assert.equal((await admin.post(`/admin/expenses/${b.id}/pay`, { from: "bank", date: today })).status, 409); assert.equal(await bal(A.bank), bank - 62345);
  const pdf = Buffer.from("%PDF-1.4 test receipt"); assert.equal((await admin.post(`/admin/expenses/${a.id}/files?name=r.pdf`, Buffer.from("<html>not a receipt</html>"))).status, 400); ok(await admin.post(`/admin/expenses/${a.id}/files?name=r.pdf`, pdf));
  const f = await db.one("select * from files"); assert.ok(!f.data_enc.includes("receipt")); assert.deepEqual((await admin.get("/admin/files/" + f.id)).data, pdf);
  ok(await admin.post(`/admin/expenses/${b.id}/void`, { reason: "Entered twice" })); ok(await admin.post(`/admin/expenses/${a.id}/void`, { reason: "Wrong" })); assert.equal((await profitAndLoss(null, today)).netProfit, before.netProfit); assert.equal(await bal(A.bank), bank);
});
test("journals must balance, can't touch booking accounts, and are never edited", async () => {
  const j = (lines, date = today) => admin.post("/admin/journals", { date, memo: "Test", lines }), l = (account, debit, credit) => ({ account, debit, credit });
  assert.equal((await j([l("1000", 100, 0), l("3000", 0, 99)])).status, 400); assert.equal((await j([l("1100", 100, 0), l("3000", 0, 100)])).status, 400); assert.equal((await j([l("1000", 0, 0), l("3000", 0, 0)])).status, 400);
  const { id } = ok(await j([l("1000", 500000, 0), l("3000", 0, 500000)])); ok(await admin.post(`/admin/journals/${id}/reverse`)); assert.equal((await admin.post(`/admin/journals/${id}/reverse`)).status, 409); ok(await j([l("1000", 500000, 0), l("3000", 0, 500000)]));
  await assert.rejects(db.query("update journal_lines set debit=1")); await assert.rejects(db.query("delete from journals"));
  await assert.rejects(tx(async q => { const x = await q.one("insert into journals(entry_date,memo,source) values(now(),'bad','manual') returning id"); await q.query("insert into journal_lines(journal_id,account_code,debit) values($1,'1000',5)", [x.id]); }), /balance/);
});
test("closed periods refuse new entries", async () => {
  const y = addDays(-1); ok(await admin.put("/admin/books-closed", { through: y })); const r = await admin.post("/admin/journals", { date: y, memo: "Late", lines: [{ account: "1000", debit: 1, credit: 0 }, { account: "3000", debit: 0, credit: 1 }] }); assert.equal(r.status, 409); assert.match(r.data.error, /closed/); ok(await admin.put("/admin/books-closed", { through: null }));
});
test("profit rolls into earlier years and the balance sheet balances on every date", async () => {
  ok(await admin.post("/admin/journals", { date: "2024-06-30", memo: "Old income", lines: [{ account: "1000", debit: 70000, credit: 0 }, { account: "4800", debit: 0, credit: 70000 }] }));
  for (const d of ["2024-01-01", "2024-12-31", "2025-06-01", today]) assert.ok((await balanceSheet(d)).balanced, d);
  assert.equal((await balanceSheet("2025-06-01")).equity.find(e => /earlier/.test(e.name)).amount, 70000); assert.equal((await profitAndLoss("2025-01-01", "2025-12-31")).netProfit, 0);
});
test("reports download as CSV and PDF, and match the screen", async () => {
  const q = `?from=2000-01-01&to=${today}`; await db.query("update suppliers set name='=cmd()' where id=(select id from suppliers order by created_at desc limit 1)");
  for (const n of ["profit-and-loss", "balance-sheet", "trial-balance", "monthly", "expenses", "bookings", "receivables", "payables"]) {
    const s = ok(await admin.get(`/admin/reports/${n}${q}`)), csv = (await admin.get(`/admin/reports/${n}.csv${q}`)).data.toString(), pdf = (await admin.get(`/admin/reports/${n}.pdf${q}`)).data;
    assert.ok(csv.includes(s.title)); assert.equal(pdf.subarray(0, 5).toString(), "%PDF-"); assert.ok(pdf.subarray(-10).toString().includes("%%EOF")); assert.doesNotMatch(csv, /(^|,)=cmd/m);
  }
  const p = await profitAndLoss("2000-01-01", today), csv = (await admin.get(`/admin/reports/profit-and-loss.csv${q}`)).data.toString(); assert.match(csv, new RegExp(`Net profit,${(p.netProfit / 100).toFixed(2)}`));
  const d = ok(await admin.get("/admin/dashboard" + q)); assert.equal(d.money.net, p.netProfit); assert.equal(d.booksOk, true); assert.equal(d.counts.total, d.counts.pending + d.counts.confirmed + d.counts.completed + d.counts.cancelled); assert.equal((await admin.get("/admin/reports/nope")).status, 404);
});
