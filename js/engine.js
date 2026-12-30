// Cost estimates, currency and saved data. Everything here is an estimate, never a live price.
const STYLES={
backpacking:{name:"Backpacking",i:0,cabin:"economy",split:[.41,.31,.12,.16],extra:[45,.03],line:"Hostels, buses, street food and free days out."},
balanced:{name:"Balanced",i:1,cabin:"economy",split:[.48,.26,.1,.16],extra:[80,.04],line:"Comfortable stays with a few special splurges."},
luxury:{name:"Luxury",i:2,cabin:"business",split:[.54,.24,.09,.13],extra:[180,.05],line:"Five-star stays, private transfers and fine dining."}};
const CABINS={economy:["Economy",1],premium:["Premium economy",1.7],business:["Business",3.4],first:["First",5.6]};
// Departure cities: name, country, latitude, longitude
const ORIGINS=[["Philipsburg","St. Maarten",18.04,-63.11],["Atlanta","United States",33.64,-84.43],["Amsterdam","Netherlands",52.31,4.76],["Auckland","New Zealand",-37.01,174.79],["Bangkok","Thailand",13.69,100.75],["Boston","United States",42.36,-71.01],["Bridgetown","Barbados",13.07,-59.49],["Buenos Aires","Argentina",-34.82,-58.54],["Cairo","Egypt",30.11,31.41],["Cape Town","South Africa",-33.97,18.6],["Chicago","United States",41.97,-87.91],["Dallas","United States",32.9,-97.04],["Delhi","India",28.56,77.1],["Dubai","United Arab Emirates",25.25,55.36],["Dublin","Ireland",53.42,-6.27],["Frankfurt","Germany",50.03,8.56],["Hong Kong","Hong Kong",22.31,113.92],["Houston","United States",29.98,-95.34],["Istanbul","Turkey",41.26,28.74],["Johannesburg","South Africa",-26.14,28.25],["Kingston","Jamaica",17.94,-76.79],["Lagos","Nigeria",6.58,3.32],["Lisbon","Portugal",38.77,-9.13],["London","United Kingdom",51.47,-.45],["Los Angeles","United States",33.94,-118.41],["Madrid","Spain",40.47,-3.56],["Manchester","United Kingdom",53.35,-2.28],["Melbourne","Australia",-37.67,144.84],["Mexico City","Mexico",19.44,-99.07],["Miami","United States",25.79,-80.29],["Montréal","Canada",45.47,-73.74],["Mumbai","India",19.09,72.87],["Nairobi","Kenya",-1.32,36.93],["New York","United States",40.64,-73.78],["Paris","France",49.01,2.55],["Port of Spain","Trinidad and Tobago",10.6,-61.34],["Rome","Italy",41.8,12.24],["San Francisco","United States",37.62,-122.38],["San Juan","Puerto Rico",18.44,-66],["São Paulo","Brazil",-23.43,-46.47],["Seoul","South Korea",37.46,126.44],["Singapore","Singapore",1.36,103.99],["Sydney","Australia",-33.95,151.18],["Tokyo","Japan",35.55,139.78],["Toronto","Canada",43.68,-79.63]].map(([city,country,lat,lon])=>({city,country,lat,lon}));
const byId=id=>DESTINATIONS.find(d=>d.id===id);
const origin=city=>ORIGINS.find(o=>o.city===city)||ORIGINS.find(o=>o.city==="New York");
function km(a,b){const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const inSeason=(d,month)=>!month||d.months.includes(month);
// Busy months cost more. Christmas and New Year cost most.
const season=(d,month)=>!month?1:month===12?1.2:d.months.includes(month)?1.08:.94;
function flightCost(from,d,cabin="economy",month=0,thrift=1){
const dist=km(from,d);
if(dist<120)return 0;
const base=90+.105*Math.min(dist,3000)+.068*Math.max(0,dist-3000);
return base*CABINS[cabin][1]*season(d,month)*thrift;
}
function flightHours(from,d){return Math.max(.7,km(from,d)/820+.6)}
// Whole-trip estimate for a group. Rooms are priced per person, so solo travellers may pay more.
function estimate({from,d,style="balanced",nights=7,people=2,month=0,cabin}){
const s=STYLES[style],day=d.cost[s.i],n=Math.max(1,nights),p=Math.max(1,people),k=season(d,month);
const parts={flights:flightCost(from,d,cabin||s.cabin,month,style==="backpacking"?.86:1)*p,stay:day*s.split[0]*n*p*k,food:day*s.split[1]*n*p,transport:day*s.split[2]*n*p,fun:day*s.split[3]*n*p};
parts.extra=s.extra[0]*p+(parts.stay+parts.food+parts.transport+parts.fun)*s.extra[1];
for(const x in parts)parts[x]=Math.round(parts[x]);
return {...parts,total:Object.values(parts).reduce((a,b)=>a+b,0),daily:Math.round((parts.stay+parts.food+parts.transport+parts.fun)/n/p)};
}
const PARTS={flights:"Round-trip flights",stay:"Accommodation",food:"Food",transport:"Local transport",fun:"Activities",extra:"Insurance, visas and extras"};
function longest(q,budget){let n=0;while(n<60&&estimate({...q,nights:n+1}).total<=budget)n++;return n}
// Finds places a budget really covers. US law restricts tourist trips to Cuba, and places under a "do not travel" warning are left out of "Anywhere".
function findTrips(q){
const list=(q.to?[byId(q.to)]:DESTINATIONS.filter(d=>!d.avoid&&km(q.from,d)>120&&!(d.id==="cuba"&&q.from.country==="United States"))).map(d=>{
const e=estimate({...q,d}),left=q.budget-e.total,used=e.total/q.budget;
return {d,e,left,fits:left>=0,season:!!q.month&&inSeason(d,q.month),max:longest({...q,d},q.budget),score:(q.month&&inSeason(d,q.month)?.35:0)-Math.abs(used-.82)}});
return {fits:list.filter(x=>x.fits).sort((a,b)=>b.score-a.score),over:list.filter(x=>!x.fits).sort((a,b)=>b.left-a.left)};
}
// Saved data stays in this browser
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem("farway."+k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem("farway."+k,JSON.stringify(v));return true}catch(e){return false}},clear(){try{Object.keys(localStorage).filter(k=>k.startsWith("farway.")).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
// Exchange rates for one US dollar, saved on 29 December 2026. The page asks for fresh ones when it can.
const RATES={when:"29 December 2026",live:false,r:{USD:1,EUR:.936437,GBP:.782833,CAD:1.435262,AUD:1.536959,NZD:1.859702,JPY:162.57374,CHF:.864828,CNY:6.691605,MXN:19.906623,BRL:5.666835,COP:3408.456607,PEN:3.495536,ARS:1629.996,CRC:443.781781,DOP:60.886313,JMD:158.450612,TTD:6.789011,BBD:2,XCD:2.7,AWG:1.79,XCG:1.79,BSD:1,CUP:24,HTG:131.238709,MAD:10.263772,KES:130.135953,ZAR:17.842496,EGP:53.881803,THB:34.049895,VND:25973.518106,IDR:18461.910354,INR:93.525357,NPR:149.654439,KRW:1338.595884,AED:3.6725,TRY:51.656222,ISK:127.061727,MVR:15.451202}};
const convert=(n,a,b)=>n/RATES.r[a]*RATES.r[b];
let currency=store.get("currency","USD");if(!RATES.r[currency])currency="USD";
function cash(n,c="USD"){try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c,maximumFractionDigits:0}).format(n)}catch(e){return c+" "+Math.round(n).toLocaleString("en-US")}}
const money=usd=>cash(convert(usd,"USD",currency),currency);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
if(typeof module!=="undefined")module.exports={estimate,findTrips,flightCost,km,ORIGINS,origin,byId,STYLES,longest,convert,cash,season};
