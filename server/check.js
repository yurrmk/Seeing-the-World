// Input rules. Anything that doesn't fit is refused before it reaches the database.
import { z } from "zod";
import { bad } from "./errors.js";

const line = (max, min = 1) => z.string().trim().min(min).max(max).regex(/^[^\x00-\x1f\x7f]*$/, "contains characters that aren't allowed");
const para = max => z.string().trim().max(max).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/, "contains characters that aren't allowed");
const cents = z.number().int().min(0).max(1e11), plus = cents.min(1);
const day = z.iso.date().refine(d => d >= "2000-01-01" && d <= "2100-12-31", "is out of range");
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().min(10, "must be at least 10 characters").max(200);
const uuid = z.uuid(), id = z.number().int().positive();
const orNull = s => s.nullish().transform(x => x || null);
const method = z.enum(["bank", "cash"]);
const trip = z.object({ id: z.string().regex(/^[\w-]{1,40}$/) }).loose().refine(t => JSON.stringify(t).length < 60000, "is too large");
const airport = z.string().regex(/^[A-Z]{3}$/, "must be an airport code"), savedItem = z.object({ id: line(160) }).loose().refine(x => JSON.stringify(x).length < 1500, "is too large");
const itinerary = z.object({ from: line(80), style: line(20), stops: z.array(z.object({ place: line(80), nights: z.number().int().min(1).max(60), stay: line(40) })).min(1).max(30), days: z.array(z.object({ place: line(80), activities: z.array(line(90)).max(30) })).max(400) });

export const rules = {
  register: z.object({ name: line(80), email, password, home_city: orNull(line(80)) }),
  login: z.object({ email, password: z.string().min(1).max(200) }),
  email: z.object({ email }), verify: z.object({ token: z.string().min(20).max(100), password: z.string().min(1).max(200) }), reset: z.object({ token: z.string().min(20).max(100), password }),
  profile: z.object({ name: line(80), home_city: orNull(line(80)), currency: z.string().regex(/^[A-Z]{3}$/) }),
  password: z.object({ current: z.string().max(200), password }),
  itineraries: z.object({ trips: z.array(trip).max(100) }),
  bookingRequest: z.object({ title: line(80), itinerary, start_date: day, end_date: day, travellers: z.number().int().min(1).max(12), notes: para(2000).optional(), phone: orNull(z.string().trim().regex(/^[+\d][\d\s().-]{5,24}$/, "doesn't look like a phone number")), estimate_cents: cents }).refine(b => b.end_date >= b.start_date, { path: ["end_date"], message: "must be after the start" }),
  reason: z.object({ reason: line(300) }),
  flightSearch: z.object({ from: airport, to: airport, date: day, back: day, people: z.number().int().min(1).max(9), cabin: z.enum(["economy", "premium", "business", "first"]) }).refine(q => q.back > q.date, { path: ["back"], message: "must be after you leave" }).refine(q => q.from !== q.to, { path: ["to"], message: "must be a different airport" }),
  staySearch: z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180), checkin: day, checkout: day, people: z.number().int().min(1).max(12), rooms: z.number().int().min(1).max(12) }).refine(q => q.checkout > q.checkin, { path: ["checkout"], message: "must be after you arrive" }).refine(q => q.rooms <= q.people, { path: ["rooms"], message: "must be no more than the travellers" }),
  saved: z.object({ places: z.array(z.string().regex(/^[a-z-]{1,60}$/)).max(200), stays: z.array(savedItem).max(200), flights: z.array(savedItem).max(200) }),
  items: z.object({ items: z.array(z.object({ kind: z.enum(["flight", "hotel", "activity", "transport", "insurance", "other"]), description: line(200), supplier_id: orNull(uuid), supplier_ref: orNull(line(80)), cost_cents: cents, price_cents: cents })).max(60) }),
  cancel: z.object({ reason: line(300), fee: cents, itemCosts: z.record(uuid, cents).default({}) }),
  payment: z.object({ amount: plus, method, date: day, note: orNull(line(200)) }),
  refund: z.object({ amount: plus, method: z.enum(["bank", "cash", "stripe"]), paymentId: id.nullish(), goodwill: z.boolean(), reason: line(300) }),
  update: z.object({ kind: z.enum(["flight", "hotel", "general"]), body: para(3000).min(1) }),
  supplier: z.object({ name: line(120), kind: z.enum(["airline", "hotel", "activity", "transport", "insurance", "other"]), email: z.union([z.literal(""), email]).nullish().transform(x => x || null), bank_details: para(1000).optional(), active: z.boolean().default(true) }),
  supplierPayment: z.object({ supplier_id: uuid, direction: z.enum(["paid", "refund"]), amount: plus, from: method, date: day, reference: orNull(line(120)) }),
  expense: z.object({ category_id: id, supplier_id: orNull(uuid), description: line(300), amount: plus, date: day, paid: z.boolean(), from: method.optional() }),
  payExpense: z.object({ from: method, date: day }),
  category: z.object({ name: line(60), account_code: z.string().regex(/^\d{4}$/) }),
  journal: z.object({ date: day, memo: line(300), lines: z.array(z.object({ account: z.string().regex(/^\d{4}$/), debit: cents, credit: cents })).min(2).max(40) }),
  closeBooks: z.object({ through: day.nullable() }),
  staff: z.object({ name: line(80), email, role: z.enum(["agent", "accountant", "admin"]) }),
  user: z.object({ role: z.enum(["customer", "agent", "accountant", "admin"]), disabled: z.boolean() }),
  template: z.object({ subject: line(200), body: para(10000).min(1) }),
  confirmPassword: z.object({ password: z.string().min(1).max(200) }),
  settings: z.object({ payment_instructions: para(2000) }),
  range: z.object({ from: day, to: day }).refine(r => r.to >= r.from, { path: ["to"], message: "must be after the start" }),
  asOf: z.object({ to: day }), uuid, id: z.coerce.number().int().positive(),
};
export function check(rule, value) {
  const r = rules[rule].safeParse(value ?? {});
  if (r.success) return r.data;
  const i = r.error.issues[0], where = i.path.filter(p => typeof p === "string").join(" ").replace(/_/g, " ").replace(/ (id|cents)$/, "");
  const what = i.code === "custom" || /^(must|contains|doesn't|is )/.test(i.message) ? i.message : i.code === "too_big" ? "is too long or too large" : i.code === "too_small" ? "is missing or too small" : "is missing or isn't valid";
  throw bad(`${where ? where[0].toUpperCase() + where.slice(1) : "This"} ${what}.`);
}
