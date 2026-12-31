// Router and interaction. Pages are plain links such as #explore and #place-japan.
const app=document.getElementById("app"),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let timers=[],watcher;
const toast=m=>{const t=document.getElementById("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2600)};
const go=h=>{if(location.hash==="#"+h)render();else location.hash=h};
const NAV={explore:/^(explore|place)/,flights:/^flights/,stays:/^stays/,experiences:/^(experiences|luxury|backpacking|balanced)/,planner:/^(plan|trips)/,guides:/^(guide|tools)/,signin:/^(signin|saved|account|booking|request|register|forgot|verify|reset)/,home:/^(home)?$/};
function html(route){
if(route.startsWith("place-"))return pages.place(route.slice(6));
if(route.startsWith("guide-"))return pages.guide(route.slice(6));
if(EXPERIENCES[route])return pages.style(route);
const own=accountRoute(route);if(own!==null)return own;
return Object.hasOwn(pages,route)&&!["place","guide","style"].includes(route)?pages[route]():pages.lost();
}
function draw(route){
timers.forEach(clearInterval);timers=[];app.innerHTML=html(route);
const h=app.querySelector("h1"),t=h?.textContent;document.title=route==="home"||!t?"Farway Travel":t+" | Farway Travel";
document.body.dataset.page=route;
document.querySelectorAll("[data-nav]").forEach(a=>{const on=NAV[a.dataset.nav].test(route);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
document.querySelectorAll(".savedcount").forEach(x=>x.textContent=wish().length||"");
document.getElementById("who").textContent=profile()?profile().name:"Sign In";
watcher?.disconnect();
const r=app.querySelectorAll(".reveal");
if(calm||!("IntersectionObserver" in window))r.forEach(x=>x.classList.add("in"));
else{watcher=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");watcher.unobserve(e.target)}}),{rootMargin:"0px 0px -5%"});r.forEach(x=>watcher.observe(x))}
if(route==="home")home();
if(route==="flights")fill(flightResults);
if(route==="stays")fill(stayResults);
accountDrawn(route);planDrawn(route);
}
const current=()=>location.hash.slice(1)||"home";
function render(keep){
const route=current(),y=scrollY,after=()=>{if(keep===true)scrollTo(0,y);else{scrollTo(0,0);if(render.done)app.focus({preventScroll:true})}render.done=1};
if(document.startViewTransition&&!calm&&keep!==true&&render.done){const v=document.startViewTransition(()=>{draw(route);after()});v.ready.catch(()=>{});v.finished.catch(()=>{})}else{draw(route);after()}
}
const refresh=()=>{const open=[...app.querySelectorAll("details")].map(d=>d.open),q="a,button,input,select,textarea,summary",at=[...app.querySelectorAll(q)].indexOf(document.activeElement);render(true);if(at>=0)app.querySelectorAll(q)[at]?.focus({preventScroll:true});app.querySelectorAll("details").forEach((d,i)=>d.open=!!open[i]);app.querySelectorAll(".reveal").forEach(x=>x.classList.add("in"))};
let ticket=0;
async function fill(fn){const id=++ticket,box=document.getElementById("results"),h=await fn();if(id===ticket&&box?.isConnected)box.innerHTML=h}
function home(){
const sl=[...app.querySelectorAll(".slide")];let i=0;sl[0]?.classList.add("on");
if(!calm&&sl.length>1)timers.push(setInterval(()=>{if(document.hidden)return;sl[i].classList.remove("on");i=(i+1)%sl.length;sl[i].classList.add("on")},7000));
const s=document.getElementById("slide"),show=()=>{
const n=Math.round(500*Math.pow(20,s.value/100)/50)*50,from=origin(lastSearch().from);
const style=n<1500?"backpacking":n<5000?"balanced":"luxury";let nights=n<900?3:7,q={from,budget:n,people:1,month:0,style,nights,to:""},f=findTrips(q).fits;
if(f.length<3){q={...q,nights:3,style:"backpacking"};f=findTrips(q).fits}
document.getElementById("slideout").textContent=money(n);s.setAttribute("aria-valuetext",money(n));
document.getElementById("slidepicks").innerHTML=(f.length?f.slice(0,3).map(({d,e})=>`<a href="#place-${d.id}">${pic(d.id)}<span><b>${esc(d.name)}</b>${plural(q.nights,"night")}, ${STYLES[q.style].name.toLowerCase()}, about ${money(e.total)}</span></a>`).join(""):`<p>From ${esc(from.city)}, flights alone use up most of this. A little more opens the first doors.</p>`)};
s.addEventListener("input",show);show();
}
const readSearch=f=>{const o=Object.fromEntries(new FormData(f));store.set("search",{...lastSearch(),...o})};
const editTrip=fn=>{const all=trips(),t=all.find(x=>x.id===store.get("open",""));if(!t)return;fn(t);if(!store.set("trips",all))toast("This browser is blocking saved trips");refresh()};
const newTrip=(ids,name)=>{const s=lastSearch(),stay={backpacking:"hostel",balanced:"hotel3",luxury:"hotel5"}[s.style],n=Math.max(1,+s.nights||5),each=ids.length?Math.max(1,ids.length>1?5:n):0;
const t={id:"t"+Date.now().toString(36),name:name||(ids.length?byId(ids[0]).name+" trip":"My next trip"),from:s.from,date:s.date,people:s.people,style:s.style,budget:ids.length===1?s.budget:"",stops:ids.map(id=>({id,nights:each,stay})),days:{}};
store.set("trips",[...trips(),t]);store.set("open",t.id);return t};
const dayOf=k=>k.split("-").map(Number);
// Keep each stop's activities with it when stops move or change length
function restack(t,change){let n=0;const kept=t.stops.map(x=>{const a=[];for(let i=0;i<x.nights;i++)a.push(t.days[n++]||[]);return{x,a}}),next=change(kept);t.stops=next.map(k=>k.x);t.days={};n=0;next.forEach(k=>{for(let i=0;i<k.x.nights;i++)t.days[n++]=k.a[i]||[];if(k.a.length>k.x.nights)t.days[n-1].push(...k.a.slice(k.x.nights).flat())})}
const acts={
wish(b){const id=b.dataset.id,w=wish(),on=w.includes(id);store.set("wish",on?w.filter(x=>x!==id):[...w,id]);
document.querySelectorAll(`[data-act=wish][data-id="${id}"]`).forEach(x=>{x.setAttribute("aria-pressed",!on);if(!x.classList.contains("heart"))x.textContent=on?"Save":"Saved";else x.setAttribute("aria-label",(on?"Save ":"Remove ")+byId(id).name)});
document.querySelectorAll(".savedcount").forEach(x=>x.textContent=wish().length||"");toast(on?"Removed from saved places":"Saved "+byId(id).name);if(current()==="saved")refresh()},
region(b){ex={...ex,region:b.dataset.id,q:"",max:""}},
goto(b){store.set("search",{...lastSearch(),to:b.dataset.id})},
usestyle(b){store.set("search",{...lastSearch(),style:b.dataset.id,to:""});go("finder")},
cheaper(){store.set("search",{...lastSearch(),style:"backpacking"});refresh()},
showall(){ex.all=true;document.getElementById("results").innerHTML=exResults()},
surprise(){const l=DESTINATIONS.filter(d=>suggest(d)&&!d.care&&!POPULAR.includes(d.id)&&d.id!==acts.last),d=l[Math.floor(Math.random()*l.length)];acts.last=d.id;document.getElementById("surprise").innerHTML=`<a class="postcard" href="#place-${d.id}">${pic(d.id)}<span><b>${esc(d.name)}</b>${esc(d.line)}</span></a>`},
compare(b){let c=picked(),id=b.dataset.id;if(c.includes(id))c=c.filter(x=>x!==id);else if(c.length>3)return toast("You can compare up to four places");else c.push(id);store.set("compare",c);if(current()==="compare")return refresh();const on=c.includes(id);b.setAttribute("aria-pressed",on);b.textContent=on?"Added to compare":"Compare";document.getElementById("tray").innerHTML=compareTray()},
clearcompare(){store.set("compare",[]);refresh()},
plan(b){newTrip([b.dataset.id]);go("planner");toast("Trip started")},
route(b){newTrip(b.dataset.id.split(","),b.dataset.n);go("planner")},
newtrip(){newTrip([]);refresh()},open(b){store.set("open",b.dataset.id);render()},close(){store.set("open","");render()},
deltrip(b){const all=trips(),i=all.findIndex(t=>t.id===b.dataset.id);if(b.dataset.sure){store.set("trips",all.filter((_,j)=>j!==i));refresh()}else{b.dataset.sure=1;b.textContent="Tap again to delete"}},
delstop(b){editTrip(t=>restack(t,k=>k.filter((_,i)=>i!==+b.dataset.n)))},
up(b){editTrip(t=>restack(t,k=>{const i=+b.dataset.n;[k[i-1],k[i]]=[k[i],k[i-1]];return k}))},
delact(b){const [n,i]=dayOf(b.dataset.id);editTrip(t=>t.days[n].splice(i,1))},
moveact(b){const [n,i]=dayOf(b.dataset.id);editTrip(t=>{const max=t.stops.reduce((a,x)=>a+x.nights,0);if(n+1>=max)return toast("That's the last day");(t.days[n+1]??=[]).push(...t.days[n].splice(i,1))})},
addact(b){const d=byId(b.dataset.id),a=d.acts[+b.dataset.n];let t=curTrip();if(!t||!t.stops.some(x=>x.id===d.id))t=trips().find(x=>x.stops.some(y=>y.id===d.id))||newTrip([d.id]);store.set("open",t.id);
const all=trips(),x=all.find(y=>y.id===t.id);let n=0,best=0,few=1e9;for(const s of x.stops)for(let i=0;i<s.nights;i++,n++)if(s.id===d.id&&(x.days[n]||[]).length<few){few=(x.days[n]||[]).length;best=n}
(x.days[best]??=[]).push({t:a[1],cost:actCost(d,a[0],x.style)});store.set("trips",all);toast(`Added to day ${best+1} of ${x.name}`)},
async copy(){const t=curTrip(),c=tripCost(t),txt=[t.name,...c.days.map(x=>`Day ${x.n+1}, ${x.d.name}: ${x.acts.map(a=>a.t).join(", ")||"free day"}`),`Estimated total: ${money(c.total)} for ${plural(+t.people,"traveller")}`].join("\n");try{await navigator.clipboard.writeText(txt);toast("Itinerary copied")}catch(e){toast("Copying is blocked in this browser")}},
unreview(b){const r=reviews();delete r[b.dataset.id];store.set("reviews",r);refresh()},
unspend(b){const s=store.get("spent",[]);s.splice(+b.dataset.n,1);store.set("spent",s);refresh()},
unpack(){store.set("packed",{});refresh()},
signout(){store.set("profile",null);currency="USD";store.set("currency","USD");render();toast("Signed out. Saved trips stay on this device")},
menu(b){const o=document.body.classList.toggle("menu");b.setAttribute("aria-expanded",o)},
zoom(b){const v=app.querySelector(".map svg"),w=b.dataset.id==="c"?null:v.viewBox.baseVal;if(!w){v.setAttribute("viewBox","258 172 100 40");v.dataset.z="";v.classList.add("near");return}const f=b.dataset.id==="1"?.6:1/.6,W=Math.min(1000,Math.max(60,w.width*f)),H=W*.4,cx=w.x+w.width/2,cy=w.y+w.height/2;v.setAttribute("viewBox",W===1000?"0 20 1000 400":`${Math.max(0,Math.min(1000-W,cx-W/2))} ${Math.max(0,Math.min(500-H,cy-H/2))} ${W} ${H}`);v.classList.toggle("near",W<420)}};
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();app.focus()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b)acts[b.dataset.act]?.(b);if(e.target.closest("header a")){document.body.classList.remove("menu");document.getElementById("menub").setAttribute("aria-expanded",false)}});
const forms={
find(f){readSearch(f);go("finder")},flights(f){readSearch(f);fill(flightResults);toast("Estimates updated")},stays(f){const was=lastSearch().to;readSearch(f);if(was!==lastSearch().to){st.city="";refresh()}else fill(stayResults);toast("Estimates updated")},
review(f,o){store.set("reviews",{...reviews(),[f.dataset.id]:{stars:+o.stars,text:o.text.trim()}});refresh();toast("Review saved on this device")},
profile(f,o){currency=o.cur;store.set("currency",currency);store.set("profile",{name:o.name.trim(),city:o.city});store.set("search",{...lastSearch(),from:o.city});document.getElementById("cur").value=currency;render();toast("Profile saved")},
addstop(f,o){editTrip(t=>t.stops.push({id:o.id,nights:3,stay:{backpacking:"hostel",balanced:"hotel3",luxury:"hotel5"}[t.style]}))},
addact(f,o){const n=+f.dataset.id;editTrip(t=>{const d=tripCost(t).days[n].d,a=d.acts.find(x=>x[1]===o.t);(t.days[n]??=[]).push({t:o.t.trim(),cost:a?actCost(d,a[0],t.style):0})})},
spend(f,o){store.set("spent",[...store.get("spent",[]),{t:o.t,k:o.k,usd:convert(+o.n,currency,"USD")}]);refresh()},
spendbudget(f,o){store.set("spendbudget",convert(+o.n||0,currency,"USD"));refresh()}};
document.addEventListener("submit",e=>{const f=e.target.closest("form");if(!f)return;e.preventDefault();forms[f.dataset.form]?.(f,Object.fromEntries(new FormData(f)))});
const live={explore(o){ex=o;document.getElementById("results").innerHTML=exResults();app.querySelectorAll("#results .reveal").forEach(x=>x.classList.add("in"))},flights(o){fl=o;fill(flightResults)},stays(o){st=o;fill(stayResults)},acts(o){ac=o;document.getElementById("results").innerHTML=actResults()},convert(o){cv=o;document.getElementById("converted").innerHTML=cvOut()}};
document.addEventListener("input",e=>{const f=e.target.closest("[data-live]");if(f)live[f.dataset.live](Object.fromEntries(new FormData(f)),f)});
document.addEventListener("focusin",e=>planFocus(e.target));
document.addEventListener("change",e=>{const x=e.target,d=x.dataset;
if(d.tripcmp)return tripTick(x);if(planChange(x))return;
if(x.id==="cur"){const old=currency;currency=x.value;store.set("currency",currency);const s=lastSearch(),near=n=>{const v=convert(+n,old,currency),r=v>2000?50:5;return Math.round(v/r)*r};store.set("search",{...s,budget:near(s.budget)});store.set("trips",trips().map(t=>t.budget?{...t,budget:near(t.budget)}:t));return refresh()}
if(d.change==="sort"){sortBy=x.value;return refresh()}
if(d.pack!==undefined){const p=store.get("packed",{});x.checked?p[d.pack]=1:delete p[d.pack];store.set("packed",p);const n=Object.values(PACKING).flat();document.getElementById("packcount").textContent=`${n.filter(i=>p[i]).length} of ${n.length} packed`;return}
if(d.trip)return editTrip(t=>t[d.trip]=d.trip==="people"?Math.min(12,Math.max(1,+x.value||1)):d.trip==="name"?x.value.trim()||"My trip":x.value);
if(d.stop)return editTrip(t=>{if(d.stop==="stay")t.stops[+d.n].stay=x.value;else restack(t,k=>{k[+d.n].x.nights=Math.min(60,Math.max(1,Math.round(+x.value)||1));return k})});
if(d.cost){const [n,i]=dayOf(d.cost);editTrip(t=>t.days[n][i].cost=Math.max(0,+x.value||0))}});
document.addEventListener("error",e=>{if(e.target.tagName==="IMG")e.target.classList.add("broken")},true);
addEventListener("hashchange",()=>render());
addEventListener("scroll",()=>document.body.classList.toggle("scrolled",scrollY>40),{passive:true});
document.getElementById("cur").innerHTML=opts(Object.keys(RATES.r).sort(),currency);
document.getElementById("motion").addEventListener("click",e=>{const off=document.body.classList.toggle("still");e.target.setAttribute("aria-pressed",off);e.target.textContent=off?"Play motion":"Pause motion"});
Object.assign(acts,tapPlan,accountActs);Object.assign(forms,planForms,accountForms);Object.assign(live,planLive);
render();
accountStart();planStart();
// Ask for today's exchange rates. The saved ones stay in place if this fails.
fetch("https://open.er-api.com/v6/latest/USD").then(r=>r.json()).then(j=>{if(j.result!=="success")return;for(const k in RATES.r)if(j.rates[k])RATES.r[k]=j.rates[k];RATES.when=new Date(j.time_last_update_unix*1000).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});RATES.live=true}).catch(()=>{});
