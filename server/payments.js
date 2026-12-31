// Card payments run on Stripe's own page. Card numbers never reach this server.
import Stripe from "stripe";
import { config, stripeReady } from "./config.js";
import { db, tx } from "./db.js";
import { addCardFee, addPayment, finishRefund, lock, startRefund, totals, undoRefund } from "./bookings.js";
import { alertAdmins, money } from "./email.js";
import { record } from "./activity.js";
import { Problem, conflict } from "./errors.js";

let client;
const stripe = () => {
  if (!stripeReady()) throw new Problem(503, "Card payments aren't set up yet.");
  if (!client) { const h = config.stripe.host && new URL(config.stripe.host); client = new Stripe(config.stripe.key, { maxNetworkRetries: 2, timeout: 20000, ...(h ? { host: h.hostname, port: h.port, protocol: h.protocol.slice(0, -1) } : {}) }); }
  return client;
};

export async function checkout(b) {
  const { due } = await totals(db, b);
  if (!["quoted", "confirmed", "completed", "cancelled"].includes(b.status) || due < 50) throw conflict("There's nothing to pay on this booking right now.");
  const back = `${config.appUrl}/#booking-${b.ref}`;
  const s = await stripe().checkout.sessions.create({
    mode: "payment", customer_email: b.email, success_url: back, cancel_url: back, client_reference_id: b.ref,
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: due, product_data: { name: `${b.title} (${b.ref})` } } }],
    metadata: { booking_id: b.id }, payment_intent_data: { metadata: { booking_id: b.id } }, expires_at: Math.floor(Date.now() / 1000) + 3600,
  });
  return s.url;
}

async function readFee(paymentId, intent) {
  const pi = await stripe().paymentIntents.retrieve(intent, { expand: ["latest_charge.balance_transaction"] });
  const fee = pi.latest_charge?.balance_transaction?.fee;
  if (Number.isInteger(fee)) await tx(q => addCardFee(q, paymentId, fee));
}

export async function webhook(raw, signature) {
  let e;
  try { e = stripe().webhooks.constructEvent(raw, signature, config.stripe.webhook); } catch (x) { if (x instanceof Problem) throw x; throw new Problem(400, "The signature isn't valid."); }
  const o = e.data.object, actor = { actor: "Stripe" };
  if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(e.type) && o.payment_status === "paid" && o.metadata?.booking_id) {
    if (o.currency !== "usd") throw new Error("Unexpected payment currency " + o.currency);
    const p = await tx(q => addPayment(q, o.metadata.booking_id, { amount: o.amount_total, method: "stripe", external: o.payment_intent }, actor));
    if (p) await readFee(p.id, o.payment_intent).catch(x => console.warn("Card fee will be read later:", x.message));
  }
  if (["refund.updated", "refund.failed", "charge.refund.updated"].includes(e.type) && ["failed", "canceled"].includes(o.status)) {
    const r = await db.one("select id from refunds where external_ref=$1 or id::text=$2", [o.id, o.metadata?.refund_id || ""]);
    if (r) await failRefund(r.id, o.failure_reason || "The bank returned the refund");
  }
}
async function failRefund(id, error) {
  const u = await tx(q => undoRefund(q, id, error));
  if (u) { await record({ actor: "Stripe" }, "Refund failed", u.ref, { error }); await alertAdmins("refund_failed", { booking_ref: u.ref, amount: money(u.amount), error, link: `${config.appUrl}/admin/#booking/${u.id}` }); }
}

async function sendRefund(r) {
  const p = await db.one("select external_ref from payments where id=$1", [r.payment_id]);
  let done;
  try {
    // The idempotency key means asking twice still refunds once
    done = await stripe().refunds.create({ payment_intent: p.external_ref, amount: r.amount_cents, metadata: { refund_id: String(r.id) } }, { idempotencyKey: `farway-refund-${r.id}-${Date.parse(r.created_at)}` });
  } catch (e) {
    if (e.type === "StripeInvalidRequestError" || e.type === "StripeCardError") { await failRefund(r.id, e.message); throw conflict("Stripe refused this refund: " + e.message); }
    console.warn("Refund will be tried again:", e.message);
    return "pending";
  }
  if (["failed", "canceled"].includes(done.status)) { await failRefund(r.id, done.failure_reason || "Stripe couldn't send it"); throw conflict("Stripe couldn't send this refund."); }
  await tx(q => finishRefund(q, r.id, done.id));
  return "done";
}
export async function refund(input, req) {
  if (input.method === "stripe") stripe();
  const r = await startRefund(input, req);
  return r.method === "stripe" ? sendRefund(r) : "done";
}
// Finishes card work that was interrupted, such as by a restart
export async function catchUp() {
  if (!stripeReady()) return;
  for (const p of await db.all("select id,external_ref from payments where method='stripe' and fee_cents is null and created_at>now()-interval '14 days' limit 50")) await readFee(p.id, p.external_ref).catch(() => {});
  for (const r of await db.all("select * from refunds where status='pending' and method='stripe' and created_at<now()-interval '5 minutes' and created_at>now()-interval '20 hours'")) await sendRefund(r).catch(() => {});
  // After a day Stripe forgets the key, so a person has to look before anything is sent again
  for (const r of await db.all("select id from refunds where status='pending' and method='stripe' and created_at<=now()-interval '20 hours'")) await failRefund(r.id, "No answer from Stripe for 20 hours. Check Stripe before trying again.");
}
