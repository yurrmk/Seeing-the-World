import test, { after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

// Stand-ins for the flight and hotel partners. They answer in the shape their documentation shows.
const seen = []; let mode = "ok";
const seg = (a, b, leave, land, dur, more = {}) => ({ origin: { iata_code: a }, destination: { iata_code: b }, departing_at: leave, arriving_at: land, duration: dur, operating_carrier: { name: "Island Air" }, passengers: [{ baggages: [{ type: "carry_on", quantity: 1 }, { type: "checked", quantity: 0 }] }], ...more });
const offer = (id, amount, live, slices) => ({ id, total_amount: amount, total_currency: "EUR", live_mode: live, owner: { name: "Island Air", iata_code: "IA" }, expires_at: "2030-01-01T00:00:00Z", slices });
const slices = [{ duration: "PT6H", segments: [seg("JFK", "MIA", "2030-03-01T08:00:00", "2030-03-01T11:00:00", "PT3H"), seg("MIA", "SXM", "2030-03-01T12:30:00", "2030-03-01T16:30:00", "PT3H")] }, { duration: "PT4H15M", segments: [seg("SXM", "JFK", "2030-03-08T12:00:00", "2030-03-08T15:15:00", "PT4H15M")] }];
const partner = http.createServer((q, r) => {
  let b = ""; q.on("data", c => b += c).on("end", () => {
    seen.push({ url: q.url, headers: q.headers, body: JSON.parse(b) });
    if (mode === "down") { r.writeHead(500); return r.end("secret partner detail"); }
    r.setHeader("Content-Type", "application/json");
    if (q.url.startsWith("/air/")) return r.end(JSON.stringify({ data: { live_mode: false, offers: [offer("b", "900.50", true, slices), offer("a", "450.00", false, [slices[1], slices[0]]), offer("dup", "950.00", true, slices)] } }));
    r.end(JSON.stringify({ data: [{ hotelId: "h1", roomTypes: [{ rates: [{ name: "Twin", boardName: "Breakfast", retailRate: { total: [{ amount: 300, currency: "USD" }] } }, { name: "Single", retailRate: { total: [{ amount: 150, currency: "USD" }] } }] }] }, { hotelId: "h2", roomTypes: [{ rates: [{ name: "Room", retailRate: { total: [{ amount: 90, currency: "USD" }] } }] }] }, { hotelId: "nameless", roomTypes: [] }], hotels: [{ id: "h1", name: "Bay Hotel", address: "1 Beach Rd", main_photo: "https://img.example/1.jpg", rating: 8.4 }, { id: "h2", name: "Hill Inn", main_photo: "javascript:alert(1)" }] }));
  });
});
await new Promise(r => partner.listen(0, "127.0.0.1", r));
const host = `http://127.0.0.1:${partner.address().port}`;
Object.assign(process.env, { DUFFEL_ACCESS_TOKEN: "duffel_test_key", DUFFEL_API_HOST: host, LITEAPI_KEY: "sand_key", LITEAPI_HOST: host });
const { browser, db, person, stop, today } = await import("./helper.js");
after(async () => { partner.closeAllConnections(); partner.close(); await stop(); });
const trip = { from: "JFK", to: "SXM", date: "2030-03-01", back: "2030-03-08", people: 2, cabin: "premium" };
const stay = { lat: 18.03, lon: -63.05, checkin: "2030-03-01", checkout: "2030-03-08", people: 3, rooms: 2 };

test("flight results carry layovers, bags and an honest live or test label", async () => {
  const b = browser(); assert.deepEqual((await b.get("/providers")).data, { flights: "Duffel", stays: "LiteAPI" });
  const { status, data } = await b.post("/search/flights", trip); assert.equal(status, 200);
  assert.equal(data.items.length, 2, "the same flights at a higher price are left out");
  const [cheap, live] = data.items; assert.equal(cheap.total, 450); assert.equal(cheap.test, true); assert.equal(live.test, false); assert.equal(live.currency, "EUR");
  assert.deepEqual(live.legs[0].layovers, [{ airport: "MIA", hours: 1.5 }]); assert.equal(live.legs[0].hours, 6); assert.equal(live.legs[1].hours, 4.25); assert.match(live.bags, /1 cabin bag, 0 checked/);
  const sent = seen.at(-1); assert.equal(sent.headers.authorization, "Bearer duffel_test_key"); assert.equal(sent.headers["duffel-version"], "v2"); assert.equal(sent.body.data.cabin_class, "premium_economy"); assert.equal(sent.body.data.passengers.length, 2);
  const n = seen.length; await b.post("/search/flights", trip); assert.equal(seen.length, n, "a repeat comes from memory"); assert.ok(!JSON.stringify(data).includes("duffel_test_key"));
});
test("hotel results use the cheapest room for the group and safe pictures", async () => {
  const { data } = await browser().post("/search/stays", stay);
  assert.deepEqual(data.items.map(x => [x.name, x.total, x.test]), [["Hill Inn", 90, true], ["Bay Hotel", 450, true]]); assert.equal(data.items[0].image, ""); assert.equal(data.items[1].rating, 8.4);
  assert.deepEqual(seen.at(-1).body.occupancies, [{ adults: 2 }, { adults: 1 }]); assert.equal(seen.at(-1).headers["x-api-key"], "sand_key");
});
test("bad searches are refused and a partner's failure stays private", async () => {
  const b = browser();
  for (const x of [{ from: "jfk" }, { to: "JFK" }, { back: "2030-02-01" }, { people: 0 }, { cabin: "roof" }, { date: "2020-01-01" }]) assert.equal((await b.post("/search/flights", { ...trip, ...x })).status, 400, JSON.stringify(x));
  mode = "down"; const r = await b.post("/search/flights", { ...trip, people: 3 }); mode = "ok"; assert.equal(r.status, 502); assert.ok(!r.data.error.includes("secret"));
  assert.equal((await b.post("/search/flights", { ...trip, people: 3 })).status, 200, "a failure isn't remembered");
});
test("saved things belong to one customer, keep their order and can be removed", async () => {
  assert.equal((await browser().get("/saved")).status, 401);
  const a = await person("customer", "a@example.com"), b = await person("customer", "b@example.com"), hotel = { id: "Kyoto|Inn", n: "Inn", k: "hostel" };
  assert.equal((await a.put("/saved", { places: ["japan", "italy"], stays: [hotel], flights: [] })).status, 200);
  assert.deepEqual((await a.get("/saved")).data, { places: ["japan", "italy"], stays: [hotel], flights: [] }); assert.deepEqual((await b.get("/saved")).data.places, []);
  await a.put("/saved", { places: ["italy"], stays: [], flights: [] }); assert.deepEqual((await a.get("/saved")).data, { places: ["italy"], stays: [], flights: [] });
  assert.equal((await a.put("/saved", { places: ["<b>"], stays: [], flights: [] })).status, 400); assert.equal((await a.put("/saved", { places: [], stays: [{ id: "x", more: "y".repeat(2000) }], flights: [] })).status, 400);
});
test("a full trip plan is saved to the account and comes back the same", async () => {
  const { createRequire } = await import("node:module"), { make } = createRequire(import.meta.url)("../../test/load.js");
  const c = await person("customer", "c@example.com"), t = JSON.parse(JSON.stringify(make({ to: "greece", nights: 60 })));
  assert.equal((await c.put("/itineraries", { trips: [t] })).status, 200); assert.deepEqual((await c.get("/itineraries")).data.trips, [t]);
});
