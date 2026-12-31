// Runs the browser files in Node, so the planner's sums can be tested without a page.
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "..");
const files = ["js/destinations.js", "js/engine.js", "js/providers.js", "js/plan-engine.js"];
const box = vm.createContext({ module: { exports: {} }, structuredClone, Intl, URL, fetch: () => Promise.reject(new Error("offline")) });
vm.runInContext(files.map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n") + "\nObject.assign(module.exports,{byId,flightHours,km,RATES,STAY_TYPES,CABINS});", box);
const E = box.module.exports, airports = JSON.parse(fs.readFileSync(path.join(root, "places/airports.json")));
const places = id => JSON.parse(fs.readFileSync(path.join(root, "places", id + ".json")));
const air = code => airports.find(a => a[0] === code);
// Same steps as the form on the page
function make(o = {}) {
  o = { to: "japan", from: "JFK", date: "2027-04-05", nights: 7, people: 2, usd: 5000, style: "budget", ints: [], acts: [], stays: [], must: "", visa: { mode: "no", each: 0 }, ...o };
  const p = places(o.to), names = Object.keys(p).slice(0, E.citiesFor(o.nights, o.to)), st = E.PLAN_STYLES[o.style];
  const t = { id: "t1", name: "Test", from: "x", date: o.date, people: o.people, style: st.as, budget: "", stops: [{ id: o.to, nights: o.nights, stay: st.plan.stay }], days: {}, smart: { v: 1, air: air(o.from), to: air(p[names[0]].air), usd: o.usd, style: o.style, plan: { ...st.plan }, prefs: { ints: o.ints, acts: o.acts, stays: o.stays, must: o.must }, visa: o.visa, emergency: 10, cities: E.split(names, o.nights), quotes: {}, spots: Object.fromEntries(names.map(n => [n, { n, la: p[n].la, lo: p[n].lo }])) } };
  t.smart.itin = E.makeDays(t, p); return t;
}
module.exports = { E, places, airports, air, make, ids: fs.readdirSync(path.join(root, "places")).filter(f => f !== "airports.json").map(f => f.slice(0, -5)) };
