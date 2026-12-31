// The life of a booking: requested, quoted, confirmed, completed or cancelled. Each money step also writes to the books.
import { db, tx } from "./db.js";
import { A, COST_OF, MONEY_IN, balanceOf, post } from "./ledger.js";
import { bad, conflict, missing } from "./errors.js";
import { config, today } from "./config.js";
import { bookingRef, open, seal } from "./crypto.js";
import { money, queue } from "./email.js";
import { record } from "./activity.js";

export const lock = async (q, id) => { const b = await q.one("select b.*,u.email,u.name customer_name,u.phone_enc from bookings b join users u on u.id=b.user_id where b.id=$1 for update of b", [id]); if (!b) throw missing("That booking doesn't exist."); return b; };
const mailVars = b => ({ customer_name: b.customer_name, booking_ref: b.ref, trip_title: b.title, start_date: b.start_date, end_date: b.end_date, booking_url: `${config.appUrl}/#booking-${b.ref}` });
const itemLines = (items, refs) => items.map(i => `${i.description}: ${refs ? "reference " + i.supplier_ref : money(i.price_cents)}`).join("\n");
export const itemsOf = (q, id) => q.all("select i.*,s.name supplier from booking_items i left join suppliers s on s.id=i.supplier_id where i.booking_id=$1 order by i.position", [id]);
export const METHOD = { stripe: "card", bank: "bank transfer", cash: "cash" };
export const receiptNo = id => "R-" + String(id).padStart(5, "0");

export async function totals(q, b) {
  const paid = (await q.one("select coalesce(sum(amount_cents),0)::bigint n from payments where booking_id=$1 and voided_at is null", [b.id])).n;
  const r = await q.one("select coalesce(sum(amount_cents) filter(where status='done'),0)::bigint done, coalesce(sum(amount_cents) filter(where status='pending'),0)::bigint pending, coalesce(sum(amount_cents) filter(where status='pending' and not goodwill),0)::bigint held from refunds where booking_id=$1", [b.id]);
  const deposits = await balanceOf(q, A.deposits, { booking: b.id }), owed = await balanceOf(q, A.receivable, { booking: b.id });
  // Before confirmation nothing is owed in the books, so what's left to pay comes from the quote
  const due = b.confirmed_at || b.status === "cancelled" ? owed : b.status === "quoted" ? Math.max(0, b.price_cents - deposits) : 0;
  const refundable = Math.max(0, deposits - r.held);
  return { paid, refunded: r.done, refundsPending: r.pending, due, deposits, refundable, goodwillLimit: Math.max(0, paid - r.done - r.pending - refundable) };
}

export async function request(user, input, req) {
  return tx(async q => {
    const open = (await q.one("select count(*) n from bookings where user_id=$1 and status='requested'", [user.id])).n;
    if (open >= 10) throw conflict("You already have 10 trip requests waiting. We'll answer those first.");
    if (input.phone) await q.query("update users set phone_enc=$2 where id=$1", [user.id, seal(input.phone)]);
    const b = await q.one("insert into bookings(ref,user_id,title,itinerary,start_date,end_date,travellers,notes_enc,estimate_cents) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *",
      [bookingRef(), user.id, input.title, JSON.stringify(input.itinerary), input.start_date, input.end_date, input.travellers, seal(input.notes), input.estimate_cents]);
    await queue("booking_requested", user.email, mailVars({ ...b, customer_name: user.name }), q);
    await record(req, "Trip requested", b.ref, null, q);
    return b;
  });
}

export async function setItems(id, items, req) {
  return tx(async q => {
    const b = await lock(q, id);
    if (!["requested", "quoted"].includes(b.status)) throw conflict("Items can only be changed before the booking is confirmed.");
    await q.query("delete from booking_items where booking_id=$1", [id]);
    for (const [n, i] of items.entries()) await q.query("insert into booking_items(booking_id,position,kind,description,supplier_id,supplier_ref,cost_cents,price_cents) values($1,$2,$3,$4,$5,$6,$7,$8)", [id, n, i.kind, i.description, i.supplier_id, i.supplier_ref, i.cost_cents, i.price_cents]);
    const price = items.reduce((a, i) => a + i.price_cents, 0);
    // A different price needs a new quote. Adding references or costs doesn't.
    if (price !== b.price_cents) await q.query("update bookings set price_cents=$2,status='requested',quoted_at=null,accepted_at=null where id=$1", [id, price]);
    await record(req, "Booking items changed", b.ref, { items: items.length, price }, q);
  });
}

export async function quote(id, req) {
  return tx(async q => {
    const b = await lock(q, id), items = await itemsOf(q, id);
    if (!["requested", "quoted"].includes(b.status)) throw conflict("Only a new request can be quoted.");
    if (!items.length || !b.price_cents) throw bad("Add at least one item with a price before sending a quote.");
    await q.query("update bookings set status='quoted',quoted_at=now() where id=$1", [id]);
    await queue("booking_quoted", b.email, { ...mailVars(b), price: money(b.price_cents), items: itemLines(items) }, q);
    await record(req, "Quote sent", b.ref, { price: b.price_cents }, q);
  });
}
export async function accept(id, req) {
  return tx(async q => {
    const b = await lock(q, id);
    if (b.status !== "quoted") throw conflict("There's no open quote to accept.");
    if (!b.accepted_at) { await q.query("update bookings set accepted_at=now() where id=$1", [id]); await record(req, "Quote accepted", b.ref, null, q); }
  });
}

export async function confirm(id, req) {
  return tx(async q => {
    const b = await lock(q, id), items = await itemsOf(q, id), by = req.user.id, x = { booking: id };
    if (b.status !== "quoted") throw conflict("Send the quote first, then confirm.");
    if (!b.accepted_at) throw conflict("The customer hasn't accepted or paid yet.");
    for (const i of items) {
      if (!i.supplier_ref) throw bad(`Add the supplier's booking reference for "${i.description}". A booking can't be confirmed without it.`);
      if (i.cost_cents && !i.supplier_id) throw bad(`Choose the supplier for "${i.description}".`);
    }
    const deposit = Math.min(await balanceOf(q, A.deposits, x), b.price_cents);
    const lines = [[A.receivable, b.price_cents, 0, x], [A.unearned, 0, b.price_cents, x], [A.deposits, deposit, 0, x], [A.receivable, 0, deposit, x]];
    for (const i of items) lines.push([A.prepaid, i.cost_cents, 0, x], [A.suppliers, 0, i.cost_cents, { ...x, supplier: i.supplier_id }]);
    await post(q, { memo: `Booking ${b.ref} confirmed`, source: "booking", sourceId: id, by, lines });
    await q.query("update bookings set status='confirmed',confirmed_at=now() where id=$1", [id]);
    const now = await lock(q, id), t = await totals(q, now);
    await queue("booking_confirmed", b.email, { ...mailVars(b), price: money(b.price_cents), balance: money(t.due), items: itemLines(items, true) }, q);
    await queue("itinerary", b.email, { ...mailVars(b), itinerary: planText(b.itinerary) }, q);
    await record(req, "Booking confirmed", b.ref, { price: b.price_cents }, q);
  });
}
export const planText = it => it.days.map((d, n) => `Day ${n + 1}, ${d.place}: ${d.activities.join(", ") || "free day"}`).join("\n");
export async function resendItinerary(id, req) {
  return tx(async q => {
    const b = await lock(q, id);
    if (b.status !== "confirmed") throw conflict("The itinerary can be sent once the booking is confirmed.");
    await queue("itinerary", b.email, { ...mailVars(b), itinerary: planText(b.itinerary) }, q);
    await record(req, "Itinerary sent", b.ref, null, q);
  });
}

export async function complete(id, req) {
  return tx(async q => {
    const b = await lock(q, id), items = await itemsOf(q, id), x = { booking: id };
    if (b.status !== "confirmed") throw conflict("Only a confirmed booking can be completed.");
    if (b.end_date > today()) throw conflict(`This trip ends on ${b.end_date}. Sales count once the trip is over.`);
    const lines = [[A.unearned, b.price_cents, 0, x], [A.sales, 0, b.price_cents, x]];
    for (const i of items) lines.push([COST_OF[i.kind], i.cost_cents, 0, x], [A.prepaid, 0, i.cost_cents, x]);
    await post(q, { memo: `Booking ${b.ref} completed`, source: "booking", sourceId: id, by: req.user.id, lines });
    await q.query("update bookings set status='completed',completed_at=now() where id=$1", [id]);
    await record(req, "Booking completed", b.ref, null, q);
  });
}

// itemCosts: what each supplier still charges after cancelling, by item id
export async function cancel(id, { reason, fee = 0, itemCosts = {} }, req) {
  return tx(async q => {
    const b = await lock(q, id), items = await itemsOf(q, id), x = { booking: id }, was = Boolean(b.confirmed_at);
    if (["completed", "cancelled"].includes(b.status)) throw conflict(`This booking is already ${b.status}.`);
    const deposits = await balanceOf(q, A.deposits, x), owed = await balanceOf(q, A.receivable, x), lines = [];
    if (was) {
      if (fee > b.price_cents) throw bad("The fee can't be more than the trip price.");
      const applied = b.price_cents - owed, stillOwed = Math.max(0, fee - applied);
      lines.push([A.unearned, b.price_cents, 0, x], [A.cancelFees, 0, fee, x], [A.receivable, 0, owed - stillOwed, x], [A.deposits, 0, applied - fee + stillOwed, x]);
      for (const i of items) {
        const keep = itemCosts[i.id] ?? 0;
        if (keep > i.cost_cents) throw bad(`The supplier charge for "${i.description}" can't be more than its cost.`);
        await q.query("update booking_items set cancel_cost_cents=$2 where id=$1", [i.id, keep]);
        lines.push([COST_OF[i.kind], keep, 0, x], [A.suppliers, i.cost_cents - keep, 0, { ...x, supplier: i.supplier_id }], [A.prepaid, 0, i.cost_cents, x]);
      }
    } else if (fee) {
      const held = (await totals(q, b)).refundable;
      if (fee > held) throw bad("Before confirmation, the fee can't be more than what the customer has paid.");
      lines.push([A.deposits, fee, 0, x], [A.cancelFees, 0, fee, x]);
    }
    if (lines.some(l => l[1] || l[2])) await post(q, { memo: `Booking ${b.ref} cancelled`, source: "booking", sourceId: id, by: req.user.id, lines });
    await q.query("update bookings set status='cancelled',cancelled_at=now(),cancel_reason=$2,cancel_fee_cents=$3 where id=$1", [id, reason, fee]);
    const t = await totals(q, await lock(q, id));
    await queue("booking_cancelled", b.email, { ...mailVars(b), reason, fee: money(fee), refund_due: money(t.refundable), balance: money(t.due) }, q);
    await record(req, "Booking cancelled", b.ref, { reason, fee }, q);
    return { hadDeposits: deposits };
  });
}
// Customers can cancel by themselves until money or a confirmation is involved
export async function customerCancel(id, reason, req) {
  const b = await db.one("select * from bookings where id=$1", [id]), t = await totals(db, b);
  if (["requested", "quoted"].includes(b.status) && !t.deposits) { await cancel(id, { reason }, req); return "cancelled"; }
  if (b.status !== "confirmed" && b.status !== "quoted" && b.status !== "requested") throw conflict(`This booking is already ${b.status}.`);
  await db.query("update bookings set cancel_requested_at=now(),cancel_reason=$2 where id=$1 and status in('requested','quoted','confirmed')", [id, reason]);
  await record(req, "Customer asked to cancel", b.ref, { reason });
  return "requested";
}

export async function addPayment(q, bookingId, { amount, method, external = null, fee = null, date = today(), note = null }, req) {
  const b = await lock(q, bookingId), x = { booking: bookingId };
  if (external && await q.one("select 1 from payments where external_ref=$1", [external])) return null; // Stripe can send the same event twice
  if (method !== "stripe") {
    if (["requested", "cancelled"].includes(b.status) && !(await balanceOf(q, A.receivable, x))) throw conflict("There's nothing to pay on this booking yet. Send a quote first.");
    const { due } = await totals(q, b);
    if (amount > due) throw bad(`That's more than the ${money(due)} left to pay.`);
  }
  const p = await q.one("insert into payments(booking_id,amount_cents,method,external_ref,fee_cents,received_on,note,created_by) values($1,$2,$3,$4,$5,$6,$7,$8) returning *", [bookingId, amount, method, external, fee, date, note, req?.user?.id || null]);
  const toOwed = Math.min(amount, Math.max(0, await balanceOf(q, A.receivable, x)));
  await post(q, { date, memo: `Payment ${receiptNo(p.id)} for ${b.ref}`, source: "payment", sourceId: p.id, by: req?.user?.id, lines: [[MONEY_IN[method], amount, 0, x], [A.receivable, 0, toOwed, x], [A.deposits, 0, amount - toOwed, x]] });
  if (b.status === "quoted" && !b.accepted_at) await q.query("update bookings set accepted_at=now() where id=$1", [bookingId]);
  const t = await totals(q, await lock(q, bookingId));
  await queue("payment_receipt", b.email, { ...mailVars(b), receipt_number: receiptNo(p.id), amount: money(amount), paid_on: date, method: METHOD[method], balance: money(t.due) }, q);
  await record(req, "Payment recorded", b.ref, { receipt: receiptNo(p.id), amount, method }, q);
  return p;
}
export async function addCardFee(q, paymentId, fee) {
  const p = await q.one("update payments set fee_cents=$2 where id=$1 and fee_cents is null returning *", [paymentId, fee]);
  if (p && fee > 0) await post(q, { memo: `Card fee for ${receiptNo(p.id)}`, source: "payment", sourceId: p.id, lines: [[A.cardFees, fee, 0], [A.stripe, 0, fee]] });
}
export async function voidPayment(id, reason, req) {
  return tx(async q => {
    const p0 = await q.one("select booking_id from payments where id=$1", [id]);
    if (!p0) throw missing("That payment doesn't exist.");
    const b = await lock(q, p0.booking_id), x = { booking: b.id }, p = await q.one("select * from payments where id=$1", [id]);
    if (p.voided_at) throw conflict("That payment was already removed.");
    if (p.method === "stripe") throw conflict("Card payments are real money received. Refund it instead.");
    const t = await totals(q, b);
    if (p.amount_cents > t.paid - t.refunded - t.refundsPending) throw conflict("Part of this money has been refunded, so the payment can't be removed.");
    const fromDeposits = Math.min(p.amount_cents, t.refundable);
    if (p.amount_cents > fromDeposits && !b.confirmed_at) throw conflict("Part of this payment was kept as a fee, so it can't be removed.");
    await q.query("update payments set voided_at=now() where id=$1", [id]);
    await post(q, { memo: `Payment ${receiptNo(id)} removed: ${reason}`, source: "payment", sourceId: id, by: req.user.id, lines: [[A.deposits, fromDeposits, 0, x], [A.receivable, p.amount_cents - fromDeposits, 0, x], [MONEY_IN[p.method], 0, p.amount_cents, x]] });
    await record(req, "Payment removed", b.ref, { receipt: receiptNo(id), reason }, q);
  });
}

export async function startRefund({ bookingId, paymentId = null, amount, method, goodwill, reason }, req) {
  return tx(async q => {
    const b = await lock(q, bookingId), t = await totals(q, b), max = goodwill ? t.goodwillLimit : t.refundable;
    if (amount > max) throw bad(goodwill ? `A goodwill refund can be up to ${money(max)} here.` : max ? `You can refund up to ${money(max)} on this booking.` : "There's no unused money to refund. Cancel the booking first, or make it a goodwill refund.");
    if (method === "stripe") {
      const p = await q.one("select * from payments where id=$1 and booking_id=$2 and method='stripe'", [paymentId, bookingId]);
      if (!p) throw bad("Choose which card payment to refund.");
      const used = (await q.one("select coalesce(sum(amount_cents),0)::bigint n from refunds where payment_id=$1 and status<>'failed'", [paymentId])).n;
      if (amount > p.amount_cents - used) throw bad(`Only ${money(p.amount_cents - used)} of that card payment is left to refund.`);
    }
    const r = await q.one("insert into refunds(booking_id,payment_id,amount_cents,method,goodwill,reason,created_by) values($1,$2,$3,$4,$5,$6,$7) returning *", [bookingId, method === "stripe" ? paymentId : null, amount, method, goodwill, reason, req.user.id]);
    await record(req, "Refund started", b.ref, { amount, method, goodwill }, q);
    if (method !== "stripe") await finishRefund(q, r.id, null);
    return r;
  });
}
export async function finishRefund(q, id, external) {
  const r0 = await q.one("select booking_id from refunds where id=$1", [id]), b = await lock(q, r0.booking_id), x = { booking: b.id };
  const r = await q.one("update refunds set status='done',external_ref=$2,error=null where id=$1 and status='pending' returning *", [id, external]);
  if (!r) return;
  await post(q, { memo: `Refund for ${b.ref}`, source: "refund", sourceId: id, by: r.created_by, lines: [[r.goodwill ? A.goodwill : A.deposits, r.amount_cents, 0, x], [MONEY_IN[r.method], 0, r.amount_cents, x]] });
  await queue("refund", b.email, { ...mailVars(b), amount: money(r.amount_cents), method: METHOD[r.method], reason: r.reason }, q);
}
// The bank can bounce a card refund days later. The money goes back to being owed.
export async function undoRefund(q, id, error) {
  const r0 = await q.one("select booking_id from refunds where id=$1", [id]), b = await lock(q, r0.booking_id), x = { booking: b.id };
  const r = await q.one("select * from refunds where id=$1", [id]);
  if (r.status === "failed") return null;
  if (r.status === "done") await post(q, { memo: `Refund for ${b.ref} failed and came back`, source: "refund", sourceId: id, lines: [[MONEY_IN[r.method], r.amount_cents, 0, x], [r.goodwill ? A.goodwill : A.deposits, 0, r.amount_cents, x]] });
  await q.query("update refunds set status='failed',error=$2 where id=$1", [id, error]);
  return { ref: b.ref, id: b.id, amount: r.amount_cents };
}

export async function sendUpdate(id, { kind, body }, req) {
  return tx(async q => {
    const b = await lock(q, id);
    await q.query("insert into booking_updates(booking_id,kind,body,created_by) values($1,$2,$3,$4)", [id, kind, body, req.user.id]);
    await queue("travel_update", b.email, { ...mailVars(b), update_type: { flight: "Flight update", hotel: "Hotel update", general: "Travel update" }[kind], message: body }, q);
    await record(req, "Travel update sent", b.ref, { kind }, q);
  });
}
export async function details(b, staff) {
  const [items, updates, payments, refunds, t] = await Promise.all([itemsOf(db, b.id), db.all("select kind,body,created_at from booking_updates where booking_id=$1 order by id desc", [b.id]), db.all("select id,amount_cents,method,received_on,voided_at,fee_cents,note from payments where booking_id=$1 order by id", [b.id]), db.all("select id,amount_cents,method,status,goodwill,reason,error,created_at from refunds where booking_id=$1 order by id", [b.id]), totals(db, b)]);
  const { notes_enc, user_id, phone_enc, ...rest } = b, shown = ["quoted", "confirmed", "completed"].includes(b.status) || staff;
  if (staff) return { ...rest, notes: open(notes_enc), phone: open(phone_enc), items, updates, payments: payments.map(p => ({ ...p, receipt: receiptNo(p.id) })), refunds, totals: t };
  return { ...rest, price_cents: shown ? b.price_cents : 0, notes: open(notes_enc), updates, items: shown ? items.map(i => ({ kind: i.kind, description: i.description, price_cents: i.price_cents, supplier_ref: b.confirmed_at ? i.supplier_ref : null })) : [],
    payments: payments.filter(p => !p.voided_at).map(p => ({ receipt: receiptNo(p.id), amount_cents: p.amount_cents, method: METHOD[p.method], received_on: p.received_on })), refunds: refunds.filter(r => r.status !== "failed").map(r => ({ amount_cents: r.amount_cents, status: r.status, reason: r.reason })), totals: { paid: t.paid, refunded: t.refunded, due: t.due, refundable: t.refundable } };
}
