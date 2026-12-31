// Live flight and hotel searches. Keys stay here on the server. Nothing is passed off as live unless the partner says it is.
import { config } from "./config.js";
import { Problem } from "./errors.js";

const T = config.travel;
export const providers = () => ({ flights: T.duffel ? "Duffel" : "", stays: T.liteapi ? "LiteAPI" : "" });
const cache = new Map(), KEEP = 10 * 60e3;
async function once(key, get) {
  const old = cache.get(key); if (old && old.until > Date.now()) return old.value;
  const value = await get(); if (cache.size > 300) cache.delete(cache.keys().next().value);
  cache.set(key, { until: Date.now() + KEEP, value }); return value;
}
async function call(who, url, options) {
  let r; try { r = await fetch(url, { ...options, signal: AbortSignal.timeout(28000) }); } catch (e) { console.error(who, "didn't answer:", e.name); throw new Problem(502, `${who} didn't answer. Our estimates are still here, so try again in a moment.`); }
  if (!r.ok) { console.error(who, "answered", r.status, (await r.text()).slice(0, 300)); throw new Problem(502, `${who} couldn't run this search. Our estimates are still here.`); }
  return r.json();
}
// "PT8H25M" and "P1DT2H" become hours
export const isoHours = s => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(s || ""); return m ? (+m[1] || 0) * 24 + (+m[2] || 0) + (+m[3] || 0) / 60 : 0; };
const gap = (a, b) => (Date.parse(b + "Z") - Date.parse(a + "Z")) / 36e5; // both are local times at the same airport

export function readOffer(o) {
  const legs = o.slices.map(s => {
    const g = s.segments, stops = [];
    g.forEach((x, i) => { for (const y of x.stops || []) stops.push({ airport: y.airport?.iata_code || "", hours: isoHours(y.duration) }); if (i < g.length - 1) stops.push({ airport: x.destination.iata_code, hours: gap(x.arriving_at, g[i + 1].departing_at) }); });
    return { from: g[0].origin.iata_code, to: g.at(-1).destination.iata_code, leaves: g[0].departing_at, lands: g.at(-1).arriving_at, hours: isoHours(s.duration) || g.reduce((a, x) => a + isoHours(x.duration), 0) + stops.reduce((a, x) => a + x.hours, 0), layovers: stops, airlines: [...new Set(g.map(x => x.operating_carrier?.name || x.marketing_carrier?.name).filter(Boolean))] };
  });
  const bags = o.slices[0].segments[0].passengers?.[0]?.baggages, n = t => bags.filter(b => b.type === t).reduce((a, b) => a + b.quantity, 0);
  return { id: o.id, airline: o.owner.name, total: +o.total_amount, currency: o.total_currency, legs, bags: bags ? `Each person: ${n("carry_on")} cabin ${n("carry_on") === 1 ? "bag" : "bags"}, ${n("checked")} checked` : "", expires: o.expires_at, test: o.live_mode !== true };
}
export const flights = q => once("f" + JSON.stringify(q), async () => {
  if (!T.duffel) throw new Problem(503, "Live flights aren't connected yet.");
  const body = { data: { slices: [{ origin: q.from, destination: q.to, departure_date: q.date }, { origin: q.to, destination: q.from, departure_date: q.back }], passengers: Array.from({ length: q.people }, () => ({ type: "adult" })), cabin_class: { premium: "premium_economy" }[q.cabin] || q.cabin, max_connections: 2 } };
  const j = await call("Duffel", T.duffelHost + "/air/offer_requests?return_offers=true&supplier_timeout=20000", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", "Duffel-Version": "v2", Authorization: "Bearer " + T.duffel }, body: JSON.stringify(body) });
  const seen = new Set(), items = (j.data.offers || []).map(readOffer).sort((a, b) => a.total - b.total).filter(x => { const k = x.legs.map(l => l.leaves + l.lands).join() + x.airline; return !seen.has(k) && seen.add(k); }).slice(0, 40);
  return { provider: "Duffel", checkedAt: new Date().toISOString(), items };
});

export function readStays(j, test) {
  const info = new Map((j.hotels || []).map(h => [h.id, h]));
  return (j.data || []).flatMap(h => {
    const m = info.get(h.hotelId); if (!m) return [];
    const best = (h.roomTypes || []).map(r => { const prices = (r.rates || []).map(x => x.retailRate?.total?.[0]); return prices.length && prices.every(p => p && p.amount > 0) ? { total: prices.reduce((a, p) => a + p.amount, 0), currency: prices[0].currency, room: r.rates[0].name, board: r.rates[0].boardName } : null; }).filter(Boolean).sort((a, b) => a.total - b.total)[0];
    return best ? [{ id: h.hotelId, name: m.name, address: m.address || "", image: /^https:\/\//.test(m.main_photo || "") ? m.main_photo : "", rating: +m.rating || null, ...best, test }] : [];
  }).sort((a, b) => a.total - b.total);
}
export const stays = q => once("s" + JSON.stringify(q), async () => {
  if (!T.liteapi) throw new Problem(503, "Live hotel prices aren't connected yet.");
  // Share the adults between the rooms
  const occupancies = Array.from({ length: q.rooms }, (_, i) => ({ adults: Math.floor(q.people / q.rooms) + (i < q.people % q.rooms ? 1 : 0) }));
  const j = await call("LiteAPI", T.liteapiHost + "/v3.0/hotels/rates", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", "X-API-Key": T.liteapi }, body: JSON.stringify({ latitude: q.lat, longitude: q.lon, radius: 8000, checkin: q.checkin, checkout: q.checkout, occupancies, currency: "USD", guestNationality: "US", limit: 60, maxRatesPerHotel: 1, includeHotelData: true }) });
  return { provider: "LiteAPI", checkedAt: new Date().toISOString(), items: readStays(j, /^sand/.test(T.liteapi)).slice(0, 40) };
});
