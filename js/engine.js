// Cost estimates, currency and saved data. Everything here is an estimate, never a live price.
const STYLES={
backpacking:{name:"Backpacking",i:0,cabin:"economy",split:[.41,.31,.12,.16],extra:[45,.03],line:"Hostels, buses, street food and free days out."},
balanced:{name:"Balanced",i:1,cabin:"economy",split:[.48,.26,.1,.16],extra:[80,.04],line:"Comfortable stays with a few special splurges."},
luxury:{name:"Luxury",i:2,cabin:"business",split:[.54,.24,.09,.13],extra:[180,.05],line:"Five-star stays, private transfers and fine dining."}};
const CABINS={economy:["Economy",1],premium:["Premium economy",1.7],business:["Business",3.4],first:["First",5.6]};
// Departure cities: name, country, latitude, longitude
const ORIGINS=[["Philipsburg","St. Maarten",18.04,-63.11],["Atlanta","United States",33.64,-84.43],["Amsterdam","Netherlands",52.31,4.76],["Auckland","New Zealand",-37.01,174.79],["Bangkok","Thailand",13.69,100.75],["Boston","United States",42.36,-71.01],["Bridgetown","Barbados",13.07,-59.49],["Buenos Aires","Argentina",-34.82,-58.54],["Cairo","Egypt",30.11,31.41],["Cape Town","South Africa",-33.97,18.6],["Chicago","United States",41.97,-87.91],["Dallas","United States",32.9,-97.04],["Delhi","India",28.56,77.1],["Dubai","United Arab Emirates",25.25,55.36],["Dublin","Ireland",53.42,-6.27],["Frankfurt","Germany",50.03,8.56],["Hong Kong","Hong Kong",22.31,113.92],["Houston","United States",29.98,-95.34],["Istanbul","Turkey",41.26,28.74],["Johannesburg","South Africa",-26.14,28.25],["Kingston","Jamaica",17.94,-76.79],["Lagos","Nigeria",6.58,3.32],["Lisbon","Portugal",38.77,-9.13],["London","United Kingdom",51.47,-.45],["Los Angeles","United States",33.94,-118.41],["Madrid","Spain",40.47,-3.56],["Manchester","United Kingdom",53.35,-2.28],["Melbourne","Australia",-37.67,144.84],["Mexico City","Mexico",19.44,-99.07],["Miami","United States",25.79,-80.29],["Montréal","Canada",45.47,-73.74],["Mumbai","India",19.09,72.87],["Nairobi","Kenya",-1.32,36.93],["New York","United States",40.64,-73.78],["Paris","France",49.01,2.55],["Port of Spain","Trinidad and Tobago",10.6,-61.34],["Rome","Italy",41.8,12.24],["San Francisco","United States",37.62,-122.38],["San Juan","Puerto Rico",18.44,-66],["São Paulo","Brazil",-23.43,-46.47],["Seoul","South Korea",37.46,126.44],["Singapore","Singapore",1.36,103.99],["Sydney","Australia",-33.95,151.18],["Tokyo","Japan",35.55,139.78],["Toronto","Canada",43.68,-79.63]].map(([city,country,lat,lon])=>({city,country,lat,lon}));
const byId=id=>DESTINATIONS.find(d=>d.id===id);
// Places we never suggest on our own: under a "do not travel" warning, or reached only by ship
const suggest=d=>!d.avoid&&!d.ship;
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
// Finds places a budget really covers. "Anywhere" leaves out the places suggest() rules out.
function findTrips(q){
const list=(q.to?[byId(q.to)]:DESTINATIONS.filter(d=>suggest(d)&&km(q.from,d)>120)).map(d=>{
const e=estimate({...q,d}),left=q.budget-e.total,used=e.total/q.budget;
return {d,e,left,fits:left>=0,season:!!q.month&&inSeason(d,q.month),max:longest({...q,d},q.budget),score:(q.month&&inSeason(d,q.month)?.35:0)-Math.abs(used-.82)}});
return {fits:list.filter(x=>x.fits).sort((a,b)=>b.score-a.score),over:list.filter(x=>!x.fits).sort((a,b)=>b.left-a.left)};
}
// Saved data stays in this browser
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem("farway."+k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem("farway."+k,JSON.stringify(v));return true}catch(e){return false}},clear(){try{Object.keys(localStorage).filter(k=>k.startsWith("farway.")).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
// Exchange rates for one US dollar, saved on 31 December 2026. The page asks for fresh ones when it can.
const RATES={when:"31 December 2026",live:false,r:{USD:1,EUR:0.944299,GBP:0.787782,CAD:1.44177,AUD:1.54061,NZD:1.87115,JPY:162.422,CHF:0.870214,CNY:6.66411,MXN:20.0092,BRL:5.71825,COP:3473.48,PEN:3.50745,ARS:1628.48,CRC:445.506,DOP:61.2899,JMD:158.47,TTD:6.7976,BBD:2,XCD:2.7,AWG:1.79,XCG:1.79,BSD:1,CUP:24,HTG:131.374,MAD:10.2947,KES:129.978,ZAR:17.9964,EGP:53.4797,THB:33.9084,VND:25984.2,IDR:18485.1,INR:93.8434,NPR:150.22,KRW:1328.12,AED:3.6725,TRY:51.8102,ISK:127.488,MVR:15.4433,DZD:140.537,AOA:919.093,XOF:619.419,BWP:14.524,BIF:3012.1,CVE:104.128,XAF:619.419,KMF:464.565,CDF:2319.2,DJF:178.21,ERN:15,SZL:17.9964,ETB:163.533,GMD:74.4097,GHS:11.8161,GNF:8994.74,LSL:17.9964,LRD:161.267,LYD:6.56484,MGA:4621.83,MWK:1735.51,MRU:40.9008,MUR:46.747,MZN:63.8853,NAD:17.9964,NGN:1390.26,RWF:1480.92,STN:23.2526,SCR:14.3027,SLE:23.6848,SOS:571.292,SSP:6053.22,SDG:600.221,TZS:2814.55,TND:3.14085,UGX:4331.64,ZMW:22.5994,SHP:0.787782,AFN:66.4887,BDT:125.456,BTN:93.8434,BND:1.30191,KHR:4081.11,KZT:457.299,KGS:87.4545,LAK:22636.6,MYR:4.1745,MNT:3628.85,MMK:2099.46,KPW:900.371,PKR:276.457,PHP:64.304,SGD:1.30191,LKR:334.184,TJS:9.2098,TMT:3.5099,UZS:12218.5,TWD:33.0758,HKD:7.84263,MOP:8.07791,BHD:0.376,IRR:2.03317e+06,IQD:1517.8,ILS:3.3346,JOD:0.709,KWD:0.311508,LBP:89914.2,OMR:0.38491,QAR:3.64,SAR:3.75,SYP:13007.4,YER:236.544,ALL:84.0021,AMD:356.941,AZN:1.69997,BYN:3.02958,BAM:1.84689,CZK:23.1256,DKK:7.05939,GEL:2.57801,HUF:343.197,MDL:18.7435,MKD:58.0097,NOK:9.98663,PLN:4.19648,RON:5.05178,RUB:83.033,RSD:110.893,SEK:10.5908,UAH:45.3734,GIP:0.787782,BZD:2.01271,GTQ:7.6659,HNL:26.847,NIO:36.8103,PAB:1,BMD:1,BOB:11.7262,CLP:1022.94,GYD:209.647,PYG:6198.91,SRD:37.3817,UYU:41.421,VES:946.991,FKP:0.787782,KYD:0.829547,FJD:2.32403,PGK:4.53359,WST:2.83483,SBD:8.20813,TOP:2.41536,VUV:123.57,XPF:112.685}};
const convert=(n,a,b)=>n/RATES.r[a]*RATES.r[b];
let currency=store.get("currency","USD");if(!RATES.r[currency])currency="USD";
function cash(n,c="USD"){try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c,maximumFractionDigits:0}).format(n)}catch(e){return c+" "+Math.round(n).toLocaleString("en-US")}}
const money=usd=>cash(convert(usd,"USD",currency),currency);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
if(typeof module!=="undefined")module.exports={estimate,findTrips,flightCost,km,ORIGINS,origin,byId,STYLES,longest,convert,cash,season};
