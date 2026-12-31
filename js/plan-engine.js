// The trip planner's sums and schedules. No page code here, so the tests can run it on its own.
// All amounts are US dollars and all of them are estimates, unless the traveller types in a real price.
const STAY_RATE={hostel:[0,.62],guesthouse:[0,1.05],budget:[0,1.25],hotel3:[1,1],villa:[1,1.35],boutique:[1,1.3],resort:[2,1.12],hotel5:[2,1]};
const STAY_ORDER=["hostel","guesthouse","budget","hotel3","boutique","villa","hotel5","resort"];
const FARES={saver:{name:"Lowest fare",f:.8,stops:d=>d>8?2:1,t:1.75},balanced:{name:"Good balance",f:1,stops:d=>d>8?1:0,t:1.3},direct:{name:"Shortest journey",f:1.28,stops:()=>0,t:1}};
const MOVES={public:{name:"Walking, buses and trains",verb:"by bus, train or metro",kmh:16,wait:10},mixed:{name:"A mix, with some taxis",verb:"by taxi or metro",kmh:22,wait:6},car:{name:"Rental car",verb:"by car",kmh:28,wait:6},private:{name:"Private driver",verb:"with a driver",kmh:28,wait:3}};
// food and fun run from 0 (cheapest) to 2 (most expensive)
const PLAN_STYLES={
backpacking:{name:"Backpacking",line:"Hostels, buses and street food",as:"backpacking",opt:"budget",plan:{stay:"hostel",food:0,fun:.4,move:"public",cabin:"economy",fare:"saver"}},
trekking:{name:"Adventure and trekking",line:"Simple beds, big days outside",as:"backpacking",opt:"budget",plan:{stay:"guesthouse",food:.4,fun:1,move:"public",cabin:"economy",fare:"saver"}},
budget:{name:"Budget-friendly",line:"Private rooms and careful spending",as:"backpacking",opt:"budget",plan:{stay:"budget",food:.3,fun:.5,move:"public",cabin:"economy",fare:"saver"}},
comfortable:{name:"Comfortable",line:"Good hotels, easy transport",as:"balanced",opt:"comfort",plan:{stay:"hotel3",food:1,fun:1,move:"mixed",cabin:"economy",fare:"balanced"}},
luxury:{name:"Luxury",line:"Five-star stays and private transfers",as:"luxury",opt:"premium",plan:{stay:"hotel5",food:2,fun:2,move:"private",cabin:"business",fare:"balanced"}},
mixed:{name:"A mix of styles",line:"Save on most days, splurge on a few",as:"balanced",opt:"comfort",plan:{stay:"guesthouse",food:.7,fun:1.3,move:"mixed",cabin:"economy",fare:"balanced"}}};
const COST_PARTS={flights:"Flights",stay:"Accommodation",food:"Food",transport:"Local transport",fun:"Activities and excursions",insurance:"Travel insurance",visa:"Visas",emergency:"Emergency fund",extra:"Everything else"};
const INTERESTS={beaches:["Beaches",["beach"]],hiking:["Hiking",["hike"]],mountains:["Mountains",["hike","view"]],nature:["Nature",["park","hike","view","water"]],culture:["Culture and history",["sight","temple","culture","museum"]],food:["Food and restaurants",["food","market"]],nightlife:["Nightlife",["night"]],shopping:["Shopping",["shop","market"]],museums:["Museums",["museum"]],wildlife:["Wildlife",["wildlife"]],photography:["Photography",["view","area","sight"]],water:["Water sports",["water","beach"]],adventure:["Adventure activities",["fun","water"]],local:["Local experiences",["market","area","culture"]]};
const ACTIVITIES={tours:["Guided tours",["tour"]],walks:["Easy walks and viewpoints",["area","view","park"]],treks:["Hiking trails and treks",["hike"]],boats:["Boat trips and snorkelling",["water"]],shows:["Live music and shows",["night","culture"]],thrills:["Theme parks and thrills",["fun"]],eating:["Food markets and tastings",["food","market"]]};
// kind: name, hours it usually takes, price as a share of a comfortable day's cost, when it works (m, a, e)
const PLACE_KINDS={museum:["Museum",2,.09,"ma"],sight:["Landmark",1.5,.08,"ma"],temple:["Religious site",1,.02,"ma"],park:["Park or garden",1.5,.02,"ma"],beach:["Beach",2.5,0,"ma"],market:["Market",1.5,0,"ma"],view:["Viewpoint",1,.04,"ae"],hike:["Hike or nature walk",3,.02,"m"],wildlife:["Wildlife",2.5,.15,"ma"],water:["On the water",2.5,.22,"ma"],night:["Evening out",2,.12,"e"],area:["Neighbourhood walk",1.5,0,"ae"],shop:["Shopping",1.5,0,"a"],fun:["Adventure",3,.28,"ma"],culture:["Culture",1.5,.1,"ae"],food:["Food and drink",1.5,.08,"ae"],tour:["Guided tour",3,.28,"ma"]};
const SLOTS={m:["Morning",9.5],a:["Afternoon",14],e:["Evening",18.5]};
// Towns on another island, so getting there means a boat or a flight. "" is the main island.
const isleOf=(d,city)=>d.apart?.includes(city)?city:"";

// Countries where fast trains link the main cities
const FAST_RAIL=["japan","france","spain","italy","south-korea","china","germany","taiwan"];
// A few experiences cost far more than others of their kind, wherever they are
const PRICEY=[[/balloon/i,170],[/helicopter|skydiv/i,250],[/bungy|kawarau|shotover/i,130],[/paraglid/i,90],[/universal studios|ferrari world/i,85],[/great barrier reef|perito moreno/i,130],[/lagoon|tabac[oó]n/i,70,/iceland|costa-rica/],[/burj khalifa|disney/i,60]];
const LEAST={fun:22,water:12,tour:15};

const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const plain=s=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const away=(a,b)=>a&&b&&a.la!==undefined&&b.la!==undefined?km({lat:a.la,lon:a.lo},{lat:b.la,lon:b.lo}):null;
const addDays=(iso,n)=>new Date(Date.parse(iso+"T12:00:00Z")+n*864e5).toISOString().slice(0,10);
const nightsBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
// Reads a level between the three daily costs, for example 1.5 is halfway from balanced to luxury
const SHARES=Object.values(STYLES).map(s=>s.split);
const atLevel=(d,part,l)=>{const i=Math.min(1,Math.floor(l)),v=n=>d.cost[n]*SHARES[n][part];return v(i)*Math.pow(v(i+1)/v(i),l-i)};

const roomsFor=(type,people)=>type==="hostel"?people:type==="villa"?Math.ceil(people/4):Math.ceil(people/2);
// One bed, room or apartment for one night
function nightly(d,type,month){const [tier,f]=STAY_RATE[type];return d.cost[tier]*SHARES[tier][0]*f*(type==="hostel"?1:2)*season(d,month)}
function gateway(d,smart){const a=smart.to;return {lat:a?a[3]:d.lat,lon:a?a[4]:d.lon,months:d.months}}
function flightEach(d,smart,plan,month){return flightCost({lat:smart.air[3],lon:smart.air[4]},gateway(d,smart),plan.cabin,month)*FARES[plan.fare].f}
// Getting from one city to the next
function hop(d,a,b,plan,people){
const dist=away(a,b);if(!dist||a.n===b.n)return null;
const level=clamp(d.cost[1]/130,.5,1.6),water=isleOf(d,a.n)!==isleOf(d,b.n);
if(water&&dist<130)return{by:"boat",h:dist/28+1,cost:Math.round((14+.35*dist)*people),km:dist};
if(water||dist>650)return{by:"flight",h:dist/700+3,cost:Math.round((45+.07*Math.min(dist,3000))*(plan.move==="private"?1.8:1)*people),km:dist};
const road=dist*1.3;
if(FAST_RAIL.includes(d.id)&&dist>120&&plan.move!=="car"&&plan.move!=="private")return{by:"fast train",h:road/190+.7,cost:Math.round((8+.15*road)*people),km:dist};
if(plan.move==="car")return{by:"rental car",h:road/65,cost:Math.round(.13*road+5),km:dist};
if(plan.move==="private")return{by:"private driver",h:road/70,cost:Math.round((40+.6*road)*level*Math.ceil(people/4)),km:dist};
return{by:"train or bus",h:road/60+.5,cost:Math.round((3+.08*road)*level*(plan.move==="mixed"?1.3:1)*people),km:dist}}
function transportDay(d,plan,people){return plan.move==="car"?d.cost[1]*.3*Math.ceil(people/5):atLevel(d,2,{public:0,mixed:.9,private:2}[plan.move])*people}
function split(cities,nights){const n=Math.min(cities.length,nights),each=Math.floor(nights/n);return cities.slice(0,n).map((c,i)=>({n:c,nights:each+(i<nights-each*n?1:0)}))}
const citiesFor=(nights,id)=>byId(id)?.one||nights<4?1:nights<9?2:3;

const NO_TICKET=/^(Fushimi Inari|Sensō-ji|Meiji Jingu|Kyoto Imperial Palace|Notre-Dame|Central Park)$/; // entry costs nothing
const placePrice=(d,x,level)=>{if(x.p!==undefined)return x.p;if(NO_TICKET.test(x.n)||/\bfree\b/i.test(x.d||""))return 0;const more=PRICEY.find(([r,,only])=>r.test(x.n+" "+(x.d||""))&&(!only||only.test(d.id)));if(more)return more[1];return Math.round(Math.max(PLACE_KINDS[x.k][2]*Math.min(180,d.cost[1])*(level>=1.6?2:level<.6?.9:1),LEAST[x.k]||0))};
// Things to do in a city: map places first, then our own notes for the country
function choices(d,places,city){
const near=d.one?Object.keys(places||{}).filter(x=>isleOf(d,x)===isleOf(d,city)):[city],out=near.flatMap(x=>places?.[x]?.see||[]).map(x=>({...x})),named=out.map(x=>plain(x.n).replace(/ (beach|falls|national park)$/,""));
for(const a of d.acts){const t=plain(a[1]),text=t+" "+plain(a[2]);
if(/^(taste your way|slow down like|catch a celebration)/.test(t)||named.some(n=>n.length>4&&(text.includes(n)||(n.length>8&&text.includes(n.slice(0,8))))))continue;
if(!d.one&&!text.includes(plain(city)))continue;
const k=a[0]==="eat"?"food":a[0]==="see"?(/beach|bay\b/.test(t)?"beach":"sight"):a[0]==="join"?(/slow day/.test(t)?"beach":/night|music|party|carnival/.test(text)?"night":"culture"):/hik|walk|trail|climb|pic /.test(text)?"hike":/snorkel|dive|surf|sail|kayak|paddle|yacht|swim/.test(text)?"water":"fun";
out.push({n:a[1],d:a[2]||"",k,ours:1,top:.6,...(/carnival|festival|regatta|week\b|in (january|february|march|april|may|june|july|august|september|october|november|december)|tuesday/.test(text)?{seasonal:1}:{})})}
return out}
// When a place works. Reads hints in our notes, because map data has no opening hours.
function slotsFor(x){const t=plain((x.d||"")+" "+x.n);let s=PLACE_KINDS[x.k][3];
if(/full day/.test(t))return"D";
if(/mornings only|in the morning|mornings|quietest early|best early|start early|at opening time|at sunrise|sunrise/.test(t))s="m";
else if(/after dark|evening|night market|sunset|late afternoon|lively at night|at dusk/.test(t))s=/sunset|late afternoon/.test(t)?"ae":"e";
return s}
function openOn(x,dow){const t=plain((x.d||"")+" "+x.n);
if(/saturday(s)? food market|saturday crowds/.test(t))return dow===6;if(/friday to sunday/.test(t))return dow===5||dow===6||dow===0;
if(/\bfriday\b/.test(t))return dow===5;if(/\bsunday(s)?\b/.test(t))return dow===0;if(/weekend/.test(t))return dow===0||dow===6;
return !(dow===1&&x.k==="museum")}
function wanted(prefs){const w={};for(const i of prefs.ints||[])for(const k of INTERESTS[i]?.[1]||[])w[k]=(w[k]||0)+(k===INTERESTS[i][1][0]?1.4:1);for(const i of prefs.acts||[])for(const k of ACTIVITIES[i]?.[1]||[])w[k]=(w[k]||0)+1.2;return w}
function rank(x,o){
let s=(x.top?x.top*1.6:-.7)+Math.min(3.4,(o.want[x.k]||0)*1.7);
if(!Object.keys(o.want).length&&["sight","area","view","museum"].includes(x.k))s+=1;
if(o.must.some(m=>plain(x.n).includes(m)||m.includes(plain(x.n))))s+=20;
if(/check if|check it s/i.test(plain(x.d||"")))s-=1.4;if(x.seasonal)s-=3;
s-=(o.count[x.k]||0)*.75;
const p=placePrice(o.d,x,o.level);if(o.level<.8)s-=p/o.d.cost[1]*(o.level<.3?14:7);
const k=away(o.near,x);if(k!==null)s-=Math.min(2.6,k*.28);else if(x.la===undefined)s-=.4;
return s}
const keep=(d,x,level)=>{const o={n:x.n,k:x.k,p:placePrice(d,x,level),h:PLACE_KINDS[x.k][1]};if(x.d)o.d=x.d;if(x.la!==undefined){o.la=x.la;o.lo=x.lo}if(x.w)o.w=x.w;return o};
const table=x=>({n:x.n,k:x.k,la:x.la,lo:x.lo,...(x.w?{w:x.w}:{})});

/* Builds the days. The first evening is light, the day home only has a morning, moving city takes the middle of
   the day, long flights are followed by a slow morning, and every fifth day has a free afternoon. */
function makeDays(t,places,plan=t.smart.plan){
const s=t.smart,d=byId(t.stops[0].id),used=new Set(),days=[],want=wanted(s.prefs),must=(s.prefs.must||"").split(/[,;\n]/).map(plain).filter(x=>x.length>2);
const far=flightHours({lat:s.air[3],lon:s.air[4]},gateway(d,s)),count={};let n=0,prev=null;
const sea=d.ship==="cruise"?2:d.ship?1:0,total=s.cities.reduce((a,c)=>a+c.nights,0),lists={},fed=new Set();
for(const c of s.cities)lists[c.n]=choices(d,places,c.n);
const centre=c=>places?.[c]?{n:c,la:places[c].la,lo:places[c].lo}:{n:c};
function take(city,slot,near,dow,o={}){
let best=null,b=-1e9;for(const x of lists[city]){if(used.has(x.n))continue;const when=slotsFor(x);
if(when==="D"?!(slot==="m"&&o.whole):!when.includes(slot))continue;
if(!openOn(x,dow))continue;const k=away(near,x);if(o.max&&(k===null||k>o.max))continue;if(o.light&&["hike","fun","tour","water"].includes(x.k))continue;
const r=rank(x,{d,want,must,count,near,level:plan.fun})-(o.light&&placePrice(d,x,plan.fun)>0?.8:0);if(r>b){b=r;best=x}}
if(!best||(slot==="e"&&!best.top&&b<.2))return null;used.add(best.n);count[best.k]=(count[best.k]||0)+1;return {...keep(d,best,plan.fun),...(slotsFor(best)==="D"?{whole:1}:{})}}
function eat(city,near){const l=places?.[city]?.eat||[];let best=null,b=1e9;for(let pass=0;pass<2&&!best;pass++)l.forEach((x,i)=>{if(!pass&&fed.has(x.n))return;const k=away(near,x)??0,r=k*1.2+i*.06;if(r<b){b=r;best=x}});if(!best)return null;fed.add(best.n);return table(best)}
s.cities.forEach((c,ci)=>{
const last=ci===s.cities.length-1,here=centre(c.n);
for(let i=0;i<c.nights+(last?1:0);i++,n++){
const date=addDays(t.date,n),dow=new Date(date+"T12:00:00Z").getUTCDay(),day={c:c.n},arrive=n===0,home=n===total,move=i===0&&ci>0;let near=here;
if(sea){if(arrive){days.push({c:c.n,t:"arrive",e:{rest:d.ship==="cruise"?"Board your ship":"Wait for your ship, or board it"}});continue}
if(home){days.push({c:c.n,t:"home",m:{rest:"Back in port"}});continue}
if(n<=sea||n>=total-sea){days.push({c:c.n,m:{rest:"At sea"},a:{rest:"At sea"},e:{rest:"At sea"}});continue}}
if(arrive)day.t=far<4.5?"arrive":"arrive-late";else if(home)day.t="home";
if(move){const from=s.cities[ci-1].n;day.t="move";day.go={...hop(d,centre(from),here,plan,1),from,to:c.n};delete day.go.cost;delete day.go.km}
if(home&&s.cities.length>1){const g=hop(d,here,centre(s.cities[0].n),plan,1);if(g){day.go={by:g.by,h:g.h,from:c.n,to:s.cities[0].n}}}
const long=move&&day.go.h>4.5;
if(!arrive&&!(move)&&!(n===1&&far>8)&&!(home&&day.go)){day.m=take(c.n,"m",here,dow,{whole:!home&&i>0,max:home?4:0,light:home});if(day.m?.la)near=day.m}
else if(n===1&&far>8&&!home)day.m={rest:"Slow start after the long flight"};
const eatL=!arrive&&!home;if(eatL)day.l=eat(c.n,near);
if(!home&&day.t!=="arrive-late"&&!long&&!day.m?.whole){
if(!arrive&&!move&&n%5===4)day.a={rest:"Free afternoon to rest or wander"};
else{day.a=take(c.n,"a",near,dow,{light:arrive||move});if(day.a?.la)near=day.a}}
if(!home){day.r=eat(c.n,near);if(day.r)near=day.r;day.e=take(c.n,"e",near,dow,{light:1,max:arrive?6:0})}
for(const k of["m","a","l","r","e"])if(!day[k])delete day[k];
days.push(day)}});
return days}
// Ships and homestays don't have hostels and hotels, so the same price levels get other names
const CABINS_AT_SEA=["Shared cabin","Cabin with a window","Suite"];
const stayName=(d,k)=>d.ship==="cruise"?CABINS_AT_SEA[STAY_RATE[k][0]]:d.ship?"Homestay":STAY_TYPES[k].name;
const stayOpts=d=>d.ship==="cruise"?["hostel","hotel3","hotel5"]:d.ship?["guesthouse"]:STAY_ORDER;
// Which "don't miss" wishes made it in
function missed(t){const all=t.smart.itin.flatMap(x=>["m","a","e"].map(k=>plain(x[k]?.n||"")));return(t.smart.prefs.must||"").split(/[,;\n]/).map(x=>x.trim()).filter(x=>plain(x).length>2&&!all.some(n=>n&&(n.includes(plain(x))||plain(x).includes(n))))}
// Other places that fit one slot, best first
function swaps(t,places,n,slot){const s=t.smart,d=byId(t.stops[0].id),day=s.itin[n],used=new Set(s.itin.flatMap(x=>["m","a","e"].map(k=>x[k]?.n))),dow=new Date(addDays(t.date,n)+"T12:00:00Z").getUTCDay();
const o={d,want:wanted(s.prefs),must:[],count:{},level:s.plan.fun,near:places?.[day.c]?{la:places[day.c].la,lo:places[day.c].lo}:null};
return choices(d,places,day.c).filter(x=>!used.has(x.n)&&(slotsFor(x).includes(slot)||(slot==="m"&&slotsFor(x)==="D"&&!day.t))&&openOn(x,dow)).map(x=>({x:{...keep(d,x,s.plan.fun),...(slotsFor(x)==="D"?{whole:1}:{})},r:rank(x,o)})).sort((a,b)=>b.r-a.r).map(y=>y.x)}

const dayParts=t=>t.smart.itin.map((x,i,l)=>i===0||i===l.length-1?.5:1);
const actsOf=day=>["m","a","e"].map(k=>day[k]).filter(x=>x&&!x.rest);
/* What a trip costs. With no days given it uses a typical amount for activities. */
function tally(t,o={}){
const s=t.smart,d=o.d||byId(t.stops[0].id),plan=o.plan||s.plan,people=Math.max(1,+t.people),date=o.date||t.date,month=+date.slice(5,7),same=d.id===t.stops[0].id;
const nights=o.nights||s.cities.reduce((a,c)=>a+c.nights,0),itin=o.itin===undefined?s.itin:o.itin,quotes=o.plan||!same||o.nights||o.date?{}:s.quotes||{};
const cities=o.nights?split(s.cities.map(c=>c.n),nights):s.cities,p={};
const smart=same?s:{...s,to:null};
p.flights=flightEach(d,smart,plan,month)*people;
p.stay=nightly(d,plan.stay,month)*roomsFor(plan.stay,people)*nights;
p.food=atLevel(d,1,plan.food)*people*nights;
let legs=0;if(same&&s.spots)for(let i=1;i<=cities.length;i++){const a=s.spots[cities[i-1].n],b=s.spots[cities[i%cities.length].n];if(cities.length>1)legs+=hop(d,a,b,plan,people)?.cost||0}
p.transport=transportDay(d,plan,people)*nights+legs;
p.fun=itin?itin.reduce((a,x)=>a+actsOf(x).reduce((z,y)=>z+(+y.p||0),0),0)*people:atLevel(d,3,plan.fun)*.8*people*nights;
const round=k=>p[k]=Math.round(p[k]);Object.keys(p).forEach(round);
for(const k of["flights","stay"])if(quotes[k]>=0&&quotes[k]!==undefined)p[k]=Math.round(quotes[k]);
const ground=p.stay+p.food+p.transport+p.fun;
p.insurance=Math.round(Math.max(20,(nights+1)*(s.style==="trekking"?6:plan.food>=1.6?7:4.5))*people);
p.visa=Math.round((s.visa.mode==="no"?0:+s.visa.each||0)*people);
p.emergency=Math.round(ground*(s.emergency??10)/100);
p.extra=Math.round(20*people+ground*.03);
const total=Object.values(p).reduce((a,b)=>a+b,0),budget=s.usd,fixed=total-p.food-p.transport-p.fun;
return{parts:p,total,budget,left:budget-total,over:total>budget,nights,days:nights+1,people,each:total/people,allowance:Math.max(0,Math.round((budget-fixed)/(nights+1)/people)),planned:Math.round((p.food+p.transport+p.fun)/(nights+1)/people)}}
function dayCost(t,n){const s=t.smart,d=byId(t.stops[0].id),x=s.itin[n],w=dayParts(t)[n],people=+t.people,acts=actsOf(x).reduce((a,y)=>a+(+y.p||0),0)*people,food=atLevel(d,1,s.plan.food)*people*w;
let go=0;if(x.go&&s.spots)go=hop(d,s.spots[x.go.from],s.spots[x.go.to],s.plan,people)?.cost||0;
const move=transportDay(d,s.plan,people)*w+go;return{acts:Math.round(acts),food:Math.round(food),move:Math.round(move),total:Math.round(acts+food+move)}}

// The three ready-made plans, and how each may be trimmed to fit a budget without losing its character
const OPTIONS={
budget:{name:"Budget",line:"Hostels, public transport and mostly free days out.",stays:["hostel","guesthouse","budget"],plan:{stay:"hostel",food:.2,fun:.3,move:"public",cabin:"economy",fare:"saver"},trim:[{fun:0},{food:0}]},
comfort:{name:"Comfort",line:"Good hotels, some taxis and the main sights.",stays:["hotel3","boutique","villa"],plan:{stay:"hotel3",food:1,fun:1,move:"mixed",cabin:"economy",fare:"balanced"},trim:[{fare:"saver"},{move:"public"},{food:.7},{fun:.6},{stay:"budget"},{food:.5}]},
premium:{name:"Premium",line:"Five-star stays, private transfers and special experiences.",stays:["hotel5","resort"],plan:{stay:"hotel5",food:2,fun:2,move:"private",cabin:"business",fare:"balanced"},trim:[{cabin:"premium"},{cabin:"economy"},{food:1.5},{move:"mixed"},{fun:1.4},{stay:"boutique"},{fare:"saver"}]}};
const TRIM_WORDS=(a,b)=>Object.keys(b).filter(k=>b[k]!==a[k]).map(k=>k==="cabin"?`${CABINS[b.cabin][0].toLowerCase()} seats`:k==="stay"?STAY_TYPES[b.stay].name.toLowerCase():k==="move"?MOVES[b.move].name.toLowerCase():k==="fare"?"the lowest fare":k==="food"?"simpler meals":"fewer paid activities");
function options(t,places){
return Object.entries(OPTIONS).map(([id,o])=>{
const mine=(t.smart.prefs.stays||[]).filter(x=>o.stays.includes(x)).sort((a,b)=>STAY_ORDER.indexOf(a)-STAY_ORDER.indexOf(b)),full={...o.plan,...(mine.length?{stay:mine[id==="premium"?mine.length-1:0]}:{})};
let plan=full,itin=places?makeDays(t,places,plan):null,c=tally(t,{plan,itin});
for(const step of o.trim){if(!c.over)break;
if(step.stay&&nightly(byId(t.stops[0].id),step.stay,1)>=nightly(byId(t.stops[0].id),plan.stay,1))continue;
plan={...plan,...step};if(step.fun!==undefined&&places)itin=makeDays(t,places,plan);c=tally(t,{plan,itin})}
let fits=0;if(c.over)for(let n=c.nights-1;n>1;n--)if(!tally(t,{plan,itin:null,nights:n}).over){fits=n;break}
return{id,name:o.name,line:o.line,plan,itin,cost:c,trimmed:TRIM_WORDS(full,plan),fits}})}
/* Real ways to spend less, each with what it saves. Only changes that lower the total are listed. */
function savings(t,places){
const s=t.smart,d=byId(t.stops[0].id),p=s.plan,now=tally(t),out=[],add=(id,label,why,patch,cost)=>{const save=now.total-cost.total;if(save>=5)out.push({id,label,why,save,patch,fits:!cost.over})};
const cur=nightly(d,p.stay,6)*roomsFor(p.stay,now.people),q=s.quotes||{};
if(q.stay===undefined){const cheaper=Object.keys(STAY_RATE).filter(k=>nightly(d,k,6)*roomsFor(k,now.people)<cur).sort((a,b)=>nightly(d,b,6)*roomsFor(b,now.people)-nightly(d,a,6)*roomsFor(a,now.people));
for(const k of [...new Set([cheaper[0],cheaper.at(-1)])].filter(Boolean))add("stay-"+k,`Stay in ${{hostel:"hostels",guesthouse:"guesthouses",budget:"budget hotels",hotel3:"mid-range hotels",villa:"an apartment",boutique:"boutique hotels",resort:"a resort",hotel5:"luxury hotels"}[k]}`,"About "+money(nightly(d,k,+t.date.slice(5,7))*roomsFor(k,now.people))+" a night for your group",{plan:{stay:k}},tally(t,{plan:{...p,stay:k}}))}
if(q.flights===undefined){
if(p.cabin!=="economy")add("cabin","Fly economy","Same route, simpler seat",{plan:{cabin:"economy"}},tally(t,{plan:{...p,cabin:"economy"}}));
if(p.fare!=="saver")add("fare","Take the lowest fare","Usually longer, with a stop or two",{plan:{fare:"saver"}},tally(t,{plan:{...p,fare:"saver"}}))}
if(p.move!=="public")add("move","Use buses, trains and your feet","In place of taxis, a car or a driver",{plan:{move:"public"}},tally(t,{plan:{...p,move:"public"}}));
if(p.fun>.1&&places){const plan={...p,fun:0},itin=makeDays(t,places,plan);add("fun","Choose free and cheap activities","Beaches, viewpoints, markets and free museums. This rebuilds your days",{plan:{fun:0},rebuild:1},tally(t,{plan,itin}))}
if(p.food>.05)add("food",p.food>1?"Mix restaurants with local cafés":"Eat at markets and cook a little","Your biggest daily cost after your bed",{plan:{food:p.food>1?.8:0}},tally(t,{plan:{...p,food:p.food>1?.8:0}}));
let best=null;for(let i=1;i<12;i++){const x=new Date(t.date+"T12:00:00Z"),day=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+i);x.setUTCDate(Math.min(day,28));const date=x.toISOString().slice(0,10),c=tally(t,{date});if(!best||c.total<best.c.total)best={c,date}}
if(best&&!q.flights&&!q.stay)add("dates",`Go in ${new Date(best.date+"T12:00:00Z").toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"UTC"})}`,d.months.includes(+best.date.slice(5,7))?"Prices are usually lower then":`Outside the busiest months, so usually cheaper. Best weather: ${d.when}`,{date:best.date},best.c);
if(now.nights>2){let n=now.nights-1;while(n>2&&tally(t,{nights:n,itin:null,plan:p}).over)n--;if(!now.over)n=now.nights-1;add("nights",`Stay ${n} ${n===1?"night":"nights"} instead of ${now.nights}`,"A shorter trip with the same comfort. This rebuilds your days",{nights:n,rebuild:1},tally(t,{nights:n,itin:null,plan:p}))}
return out.sort((a,b)=>b.save-a.save)}
// Other countries where the same trip fits the budget
function elsewhere(t){const s=t.smart,now=tally(t),month=+t.date.slice(5,7),here=t.stops[0].id;
return DESTINATIONS.filter(d=>d.id!==here&&suggest(d)&&!d.care&&km({lat:s.air[3],lon:s.air[4]},d)>150).map(d=>({d,c:tally(t,{d,plan:s.plan,itin:null}),good:d.months.includes(month)})).filter(x=>!x.c.over&&x.c.total<now.total).map(x=>({...x,score:(x.good?.4:0)+(x.d.region===byId(here).region?.3:0)+x.c.total/now.budget})).sort((a,b)=>b.score-a.score).slice(0,3)}
// Applies savings one at a time, gentlest first, until the trip fits. Says so if it can't.
function squeeze(t,places){
let x=structuredClone(t);const did=new Map(),order=["fare","move","food","cabin","stay","fun"];
for(let guard=0;guard<14;guard++){const c=tally(x);if(!c.over)break;
const l=savings(x,places).filter(y=>y.patch.plan).sort((a,b)=>order.indexOf(a.id.split("-")[0])-order.indexOf(b.id.split("-")[0])||a.save-b.save);if(!l.length)break;
x.smart.plan={...x.smart.plan,...l[0].patch.plan};if(l[0].patch.rebuild)x.smart.itin=makeDays(x,places);did.set(l[0].id.split("-")[0],l[0].label)} // a later, cheaper step replaces an earlier one of the same kind
return{trip:x,done:[...did.values()],cost:tally(x)}}
if(typeof module!=="undefined")Object.assign(module.exports,{tally,makeDays,options,savings,elsewhere,squeeze,split,swaps,dayCost,hop,citiesFor,missed,PLAN_STYLES,INTERESTS,ACTIVITIES,COST_PARTS,OPTIONS,PLACE_KINDS,STAY_RATE,addDays,nightsBetween,nightly,actsOf,FARES,MOVES,DESTINATIONS:typeof DESTINATIONS==="undefined"?null:DESTINATIONS});
