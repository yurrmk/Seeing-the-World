/* Booking providers.
   No provider is connected yet, so every search returns estimates made on this page.
   To go live, run a small server that holds the secret keys and set FARWAY_CONFIG.apiBase to its address.
   Never put provider keys in this file: anyone can read it. See docs/INTEGRATIONS.md. */
const FARWAY_CONFIG={apiBase:"",connected:[]};
const PROVIDERS=[
{id:"amadeus",name:"Amadeus",kinds:["flights"]},{id:"booking",name:"Booking.com",kinds:["stays"]},{id:"expedia",name:"Expedia",kinds:["flights","stays"]},{id:"hostelworld",name:"Hostelworld",kinds:["stays"]},{id:"getyourguide",name:"GetYourGuide",kinds:["activities"]}];
const STAY_TYPES={
hotel5:{name:"Luxury hotel",tier:2,f:1,stars:5,am:["Pool","Spa","Breakfast","Air conditioning","Wi-Fi","Airport transfer"]},
resort:{name:"Resort",tier:2,f:1.12,stars:5,am:["Pool","Spa","Beach or nature","Family friendly","Air conditioning","Wi-Fi"]},
villa:{name:"Apartment or rental",tier:1,f:1.35,stars:4,am:["Kitchen","Air conditioning","Wi-Fi","Family friendly","Laundry"]},
boutique:{name:"Boutique hotel",tier:1,f:1.3,stars:4,am:["Breakfast","Air conditioning","Wi-Fi"]},
hotel3:{name:"Mid-range hotel",tier:1,f:1,stars:3,am:["Breakfast","Air conditioning","Wi-Fi"]},
budget:{name:"Budget hotel",tier:0,f:1.25,stars:2,am:["Wi-Fi","Air conditioning"]},
guesthouse:{name:"Guesthouse",tier:0,f:1.05,stars:2,am:["Wi-Fi","Breakfast","Kitchen"]},
hostel:{name:"Hostel",tier:0,f:.62,stars:1,am:["Wi-Fi","Kitchen","Laundry"]}};
const sample={
flights(q){
const d=byId(q.to),h=flightHours(q.from,d),far=h>8,base=c=>flightCost(q.from,d,c,q.month);
if(!base("economy"))return[];
const opts=[["Lowest fare",far?2:1,.8,1.75],["Good balance",far?1:0,1,1.3],["Shortest journey",0,1.28,1]],out=[];
for(const c of q.cabin==="any"?Object.keys(CABINS):[q.cabin])for(const [label,stops,f,t] of opts)out.push({id:c+stops+label,label,cabin:c,stops,hours:h*t+stops*1.2,price:Math.round(base(c)*f),live:false});
return out;
},
stays(q){
const d=byId(q.to),k=season(d,q.month),out=[];
Object.entries(STAY_TYPES).forEach(([t,s],a)=>d.cities.forEach((city,i)=>{
const share=[.41,.48,.54][s.tier],room=t==="hostel"?1:2,near=["central","quiet","lively"][(a+i)%3];
out.push({id:t+i,type:t,name:`${s.name} in ${near==="central"?"central ":"a "+near+" part of "}${city}`,city,stars:s.stars,amenities:s.am,unit:t==="hostel"?"bed":t==="villa"?"home":"room",price:Math.round(d.cost[s.tier]*share*s.f*room*k*[1.08,.94,1][i%3]),live:false});
}));
return out;
}};
const Providers={
active:kind=>PROVIDERS.filter(p=>p.kinds.includes(kind)&&FARWAY_CONFIG.connected.includes(p.id)),
// A result only counts as live when a connected provider sent it with the time it was checked
async search(kind,q){
if(FARWAY_CONFIG.apiBase&&this.active(kind).length){
try{
const r=await fetch(FARWAY_CONFIG.apiBase+"/"+kind+"/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(q)});
if(r.ok){const items=(await r.json()).items.map(x=>({...x,live:Boolean(x.provider&&x.checkedAt)}));return{items,live:true}}
}catch(e){}
return{items:sample[kind](q),live:false,problem:"The booking partner didn't answer, so these are estimates."};
}
return{items:sample[kind](q),live:false};
},
// Links that open a real search on the provider's own site
links:{
flights:(from,d,a,b)=>[["Google Flights","https://www.google.com/travel/flights?q="+encodeURIComponent(`Flights from ${from.city} to ${d.port}${a?" on "+a:""}${b?" through "+b:""}`)],["Expedia","https://www.expedia.com/Flights"]],
stays:(city,d,hostel)=>[["Booking.com","https://www.booking.com/searchresults.html?ss="+encodeURIComponent(city+", "+d.name)],hostel?["Hostelworld","https://www.hostelworld.com/"]:["Expedia","https://www.expedia.com/Hotels"]],
activities:d=>[["GetYourGuide","https://www.getyourguide.com/s/?q="+encodeURIComponent(d.name)]]}};
