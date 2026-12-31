const test = require("node:test"), assert = require("node:assert/strict");
const { E, make, places, air, ids, airports } = require("./load.js");
const styles = Object.keys(E.PLAN_STYLES), sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const names = t => t.smart.itin.flatMap(x => E.actsOf(x).map(a => a.n));

test("every destination has places, a known airport and whole links", () => {
  assert.equal(ids.length, E.DESTINATIONS.length);
  for (const d of E.DESTINATIONS) for (const c of d.cities) {
    const p = places(d.id)[c]; assert.ok(p, d.id + " " + c); assert.ok(air(p.air), p.air);
    assert.ok(p.see.length && (p.stay.length || d.ship), d.id + " " + c);
    for (const x of [...p.see, ...p.eat, ...p.stay]) { assert.ok(x.n && (Math.abs(x.la) <= 90 && Math.abs(x.lo) <= 180 || x.approx && x.la === undefined && x.lo === undefined), c); if (x.w) assert.match(x.w, /^https:\/\/[^\s"'<>]+$/); }
    for (const x of p.see) assert.ok(E.PLACE_KINDS[x.k], x.n + " " + x.k); for (const x of p.stay) assert.ok(E.STAY_RATE[x.k], x.n);
  }
  assert.equal(new Set(airports.map(a => a[0])).size, airports.length);
});
// The 193 members of the United Nations, its two observers, Kosovo and Taiwan, by the ids this site uses
const COUNTRIES = `afghanistan albania algeria andorra angola antigua-and-barbuda argentina armenia australia austria azerbaijan the-bahamas bahrain bangladesh barbados belarus belgium belize benin bhutan bolivia bosnia-and-herzegovina botswana brazil brunei bulgaria burkina-faso burundi cambodia cameroon canada cape-verde central-african-republic chad chile china colombia comoros costa-rica croatia cuba cyprus czechia democratic-republic-of-the-congo denmark djibouti dominica dominican-republic ecuador egypt el-salvador equatorial-guinea eritrea estonia eswatini ethiopia fiji finland france gabon the-gambia georgia germany ghana greece grenada guatemala guinea guinea-bissau guyana haiti honduras hungary iceland india indonesia iran iraq ireland israel italy ivory-coast jamaica japan jordan kazakhstan kenya kiribati kosovo kuwait kyrgyzstan laos latvia lebanon lesotho liberia libya liechtenstein lithuania luxembourg madagascar malawi malaysia maldives mali malta marshall-islands mauritania mauritius mexico micronesia moldova monaco mongolia montenegro morocco mozambique myanmar namibia nauru nepal netherlands new-zealand nicaragua niger nigeria north-korea north-macedonia norway oman pakistan palau palestine panama papua-new-guinea paraguay peru philippines poland portugal qatar republic-of-the-congo romania russia rwanda st-kitts-and-nevis st-lucia st-vincent-and-the-grenadines samoa san-marino sao-tome-and-principe saudi-arabia senegal serbia seychelles sierra-leone singapore slovakia slovenia solomon-islands somalia south-africa south-korea south-sudan spain sri-lanka sudan suriname sweden switzerland syria taiwan tajikistan tanzania thailand timor-leste togo tonga trinidad-and-tobago tunisia turkey turkmenistan tuvalu uganda ukraine united-arab-emirates united-kingdom united-states uruguay uzbekistan vanuatu vatican-city venezuela vietnam yemen zambia zimbabwe`.split(" ");
test("every country and continent is here, with what a page needs", () => {
  const have = new Set(ids), missing = COUNTRIES.filter(c => !have.has(c));
  assert.equal(COUNTRIES.length, 197); assert.deepEqual(missing, []);
  assert.deepEqual([...new Set(E.DESTINATIONS.map(d => d.region))].sort(), ["Africa", "Antarctica", "Asia", "Caribbean", "Europe", "Middle East", "North America", "Oceania", "South America"]);
  assert.equal(new Set(E.DESTINATIONS.map(d => d.id)).size, E.DESTINATIONS.length);
  for (const d of E.DESTINATIONS) {
    for (const k of ["name", "port", "capital", "money", "lang", "when", "line", "food", "manners"]) assert.ok(d[k], `${d.id} ${k}`);
    assert.ok(E.RATES.r[d.cur] > 0, d.id + " " + d.cur); assert.ok(d.cost.length === 3 && d.cost[0] < d.cost[1] && d.cost[1] < d.cost[2], d.id);
    assert.ok(d.acts.length >= 6 && d.stay.length === 3, d.id); assert.ok(!d.avoid || d.warn, d.id);
    for (const c of d.apart || []) assert.ok(d.cities.includes(c), d.id + " " + c);
  }
});
test("places reached by ship get days at sea, and are never suggested", () => {
  const t = make({ to: "antarctica", nights: 12, usd: 20000 }), l = t.smart.itin;
  assert.equal(l.length, 13); assert.deepEqual([1, 2, 10, 11].map(n => l[n].m.rest), Array(4).fill("At sea")); assert.ok(names(t).length >= 4);
  const r = E.findTrips({ from: E.origin("New York"), to: "", budget: 1e6, month: 1, people: 2, nights: 10, style: "luxury" });
  for (const x of [...r.fits, ...r.over]) assert.ok(!x.d.ship && !x.d.avoid, x.d.id);
});
test("towns that share a name stay on their own islands", () => {
  const p = places("chile"), at = n => ({ n, la: p[n].la, lo: p[n].lo });
  assert.equal(E.hop(E.byId("chile"), at("Santiago"), at("Hanga Roa"), { move: "public" }, 1).by, "flight");
  const m = places("malaysia"), mt = n => ({ n, la: m[n].la, lo: m[n].lo });
  assert.equal(E.hop(E.byId("malaysia"), mt("Kuala Lumpur"), mt("George Town"), { move: "public" }, 1).by, "train or bus");
});
test("the parts always add up, and the percentages and budget agree with them", () => {
  for (const id of ids) for (const style of styles) {
    const t = make({ to: id, style, from: id === "united-states" ? "LHR" : "JFK", nights: 9, people: 3 }), c = E.tally(t);
    assert.equal(sum(c.parts), c.total); assert.equal(c.left, c.budget - c.total); assert.equal(c.over, c.total > c.budget);
    for (const [k, v] of Object.entries(c.parts)) assert.ok(Number.isFinite(v) && v >= 0, `${id} ${style} ${k} ${v}`);
  }
});
test("the days add up to the food, transport and activities in the budget", () => {
  for (const id of ["japan", "greece", "nepal", "st-maarten", "kenya"]) for (const people of [1, 2, 5]) {
    const t = make({ to: id, people, nights: 10 }), c = E.tally(t), days = t.smart.itin.map((_, n) => E.dayCost(t, n));
    const add = k => days.reduce((a, d) => a + d[k], 0);
    assert.ok(Math.abs(add("food") - c.parts.food) <= 11); assert.ok(Math.abs(add("move") - c.parts.transport) <= 11, id + add("move") + " " + c.parts.transport); assert.ok(Math.abs(add("acts") - c.parts.fun) <= 11);
  }
});
test("spending the daily allowance uses the budget exactly", () => {
  const c = E.tally(make({ usd: 6000 })), fixed = c.total - c.parts.food - c.parts.transport - c.parts.fun;
  assert.ok(Math.abs(fixed + c.allowance * c.days * c.people - 6000) <= c.days * c.people);
  assert.equal(E.tally(make({ usd: 100 })).allowance, 0);
});
test("each trip has the right number of days, never repeats a place and moves on the right day", () => {
  for (const id of ids) for (const nights of [1, 2, 5, 12, 30, 60]) {
    const t = make({ to: id, nights, from: id === "united-states" ? "LHR" : "JFK", ints: ["beaches", "food"] }), l = names(t);
    assert.equal(t.smart.itin.length, nights + 1); assert.equal(new Set(l).size, l.length, id);
    assert.ok(JSON.stringify(t).length < 60000, "fits in the account");
    let n = 0; for (const c of t.smart.cities) { for (let i = 0; i < c.nights; i++) assert.equal(t.smart.itin[n++].c, c.n); }
    const last = t.smart.itin.at(-1); assert.equal(last.t, "home"); assert.ok(!last.a && !last.e && !last.r);
  }
});
test("days are realistic: easy arrivals, rest, no long hikes at night, museums not on Mondays", () => {
  const t = make({ nights: 14, from: "SYD", to: "united-kingdom", ints: ["museums", "hiking"] }), s = t.smart.itin;
  assert.equal(s[0].t, "arrive-late"); assert.ok(!s[0].m && !s[0].a); assert.ok(s[1].m.rest); assert.ok(s.some(x => x.a?.rest));
  s.forEach((x, n) => { assert.ok(!["hike", "museum", "beach"].includes(x.e?.k)); if (new Date(E.addDays(t.date, n) + "T12:00Z").getUTCDay() === 1) for (const a of E.actsOf(x)) assert.notEqual(a.k, "museum"); });
});
test("interests and must-sees shape the plan", () => {
  const count = (t, k) => t.smart.itin.flatMap(E.actsOf).filter(a => k.includes(a.k)).length;
  assert.ok(count(make({ to: "portugal", nights: 8, ints: ["museums"] }), ["museum"]) > count(make({ to: "portugal", nights: 8, ints: ["beaches"] }), ["museum"]));
  assert.ok(names(make({ must: "Fushimi Inari, Meiji Jingu" })).includes("Fushimi Inari"));
  const t = make({ must: "Atlantis Palace" }); assert.deepEqual([...E.missed(t)], ["Atlantis Palace"]);
});
test("styles and options cost more as they go up", () => {
  for (const id of ids) { const o = { to: id, from: id === "united-states" ? "LHR" : "JFK", usd: 1e6 }, c = s => E.tally(make({ ...o, style: s })).total; assert.ok(c("backpacking") < c("comfortable") && c("comfortable") < c("luxury"), id);
    const [a, b, p] = E.options(make(o), places(id)).map(x => x.cost.total); assert.ok(a < b && b < p, id); }
});
test("no option is over budget without saying so, and trimmed ones really fit", () => {
  for (const usd of [300, 1500, 3000, 6000, 15000]) for (const id of ["japan", "vietnam", "maldives", "st-maarten"]) for (const o of E.options(make({ to: id, usd }), places(id))) {
    assert.equal(o.cost.over, o.cost.total > usd); assert.equal(sum(o.cost.parts), o.cost.total);
    if (o.trimmed.length === 0 && o.cost.over) assert.equal(o.id, "budget");
  }
});
test("each saving lowers the total by what it says once it's used", () => {
  for (const style of ["comfortable", "luxury", "trekking"]) for (const id of ["italy", "peru", "st-maarten"]) {
    const t = make({ to: id, style, usd: 900 }), before = E.tally(t).total, list = E.savings(t, places(id)); assert.ok(list.length > 1);
    for (const s of list) {
      const x = structuredClone(t); if (s.patch.plan) Object.assign(x.smart.plan, s.patch.plan); if (s.patch.date) x.date = s.patch.date; if (s.patch.nights) { x.smart.cities = E.split(x.smart.cities.map(c => c.n), s.patch.nights); }
      if (s.patch.rebuild) x.smart.itin = E.makeDays(x, places(id));
      const real = before - E.tally(x).total; assert.ok(s.save > 0); assert.ok(Math.abs(real - s.save) <= (s.id === "nights" ? before * .06 : 1), `${id} ${style} ${s.id}: said ${s.save}, was ${real}`);
    }
  }
});
test("fitting to a budget ends within it, or says it can't", () => {
  const t = make({ to: "vietnam", style: "luxury", usd: 4500 }); assert.ok(E.tally(t).over);
  const q = E.squeeze(t, places("vietnam")); assert.ok(!q.cost.over && q.done.length); assert.ok(E.tally(t).over, "the original is left alone");
  assert.ok(q.done.filter(x => /^Stay in/.test(x)).length < 2, "names only the final kind of stay");
  assert.ok(E.squeeze(make({ usd: 50 }), places("japan")).cost.over);
});
test("other places fit the budget and leave out warnings and restricted routes", () => {
  const l = E.elsewhere(make({ to: "maldives", usd: 3500, style: "comfortable" })); assert.ok(l.length);
  for (const x of l) assert.ok(x.c.total <= 3500 && !x.d.avoid && x.d.id !== "cuba");
});
test("a real price replaces the estimate, visas and emergency money are counted", () => {
  const t = make({ visa: { mode: "yes", each: 80 } }), c = E.tally(t); assert.equal(c.parts.visa, 160);
  assert.equal(c.parts.emergency, Math.round((c.parts.stay + c.parts.food + c.parts.transport + c.parts.fun) * .1));
  t.smart.quotes.flights = 900; assert.equal(E.tally(t).parts.flights, 900); t.smart.quotes.flights = 0; assert.equal(E.tally(t).parts.flights, 0);
});
