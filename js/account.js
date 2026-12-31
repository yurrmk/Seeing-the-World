// Accounts, trip requests and bookings. Only used when the site runs on its server; see js/server.js.
let ME=null,SITE={email:false,cards:false,today:""};
const dollars=c=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(c/100);
const dateText=d=>new Date(d.slice(0,10)+"T12:00:00Z").toLocaleDateString("en-US",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const STATUS={requested:"Waiting for our quote",quoted:"Quote ready",confirmed:"Confirmed",completed:"Completed",cancelled:"Cancelled"};
async function api(path,method="GET",body){
let r;try{r=await fetch("/api"+path,{method,headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined})}catch(e){throw new Error("We couldn't reach the site. Check your connection and try again.")}
const j=await r.json().catch(()=>({}));if(!r.ok){if(r.status===401&&ME)signedOut();throw new Error(j.error||"Something went wrong. Please try again.")}return j}

// Trips are kept in the account while someone is signed in
const plainSet=store.set;let syncTimer;
store.set=(k,v)=>{const ok=plainSet(k,v);if(k==="trips"&&ME){plainSet("unsynced",true);clearTimeout(syncTimer);syncTimer=setTimeout(()=>pushTrips().catch(e=>toast(e.message)),700)}return ok};
async function pushTrips(){const now=JSON.stringify(trips());await api("/itineraries","PUT",{trips:trips()});if(JSON.stringify(trips())===now)plainSet("unsynced",false)}
async function pullTrips(merge){
if(store.get("unsynced",false)&&!merge)return pushTrips();
const r=await api("/itineraries"),mine=merge?trips().filter(t=>!r.trips.some(x=>x.id===t.id)):[];plainSet("trips",[...r.trips,...mine]);if(mine.length)await pushTrips()}
function signedIn(u){ME=u;plainSet("profile",{name:u.name,city:u.home_city||profile()?.city||lastSearch().from})}
function signedOut(){ME=null;clearTimeout(syncTimer);plainSet("profile",null);clearSaved();if(store.get("unsynced",false))return; // keep edits that never reached the account
plainSet("unsynced",null);plainSet("trips",[]);plainSet("open","")}

const savedWhere=()=>ME?"Saved to your account":"Saved on this device";
const requestButton=t=>SERVER.on&&t.stops.length?`<a class="btn" href="#request">Ask us to book this trip</a>`:"";
const say=`<p class="formsay" role="alert"></p>`;
const input=(label,name,type,more="")=>field(label,`<input name="${name}" type="${type}" ${more}>`);
const newPass=(label="Password")=>input(label,"password","password",'required minlength="10" maxlength="200" autocomplete="new-password"')+`<p class="sub">At least 10 characters.</p>`;
const narrow=(t,p,body)=>`<div class="wrap page narrow">${head(t,p)}${body}</div>`;
const noMail=()=>SITE.email||!SITE.today?"":`<p class="notice">New accounts aren't open yet, because email isn't set up on this site.</p>`;

const accountPages={
signin:()=>ME?accountPages.account():narrow("Sign in","Your trips and bookings, on any device.",`<form class="stack" data-form="login">${input("Email","email","email",'required autocomplete="email"')}${input("Password","password","password",'required autocomplete="current-password"')}<button class="btn">Sign in</button>${say}</form><p class="actions"><a href="#register">Create an account</a><a href="#forgot">I forgot my password</a></p>`),
register:()=>narrow("Create an account","Save trips, ask us to book them and follow every step.",`${noMail()}<form class="stack" data-form="register">${input("Your name","name","text",'required maxlength="80" autocomplete="name"')}${input("Email","email","email",'required autocomplete="email"')}${newPass()}${field("Home city",`<select name="home_city">${cityOpts(lastSearch().from)}</select>`)}<button class="btn">Create my account</button>${say}</form><p class="actions"><a href="#signin">I already have an account</a></p>`),
forgot:()=>narrow("Reset your password","We'll email you a link to choose a new one.",`<form class="stack" data-form="forgot">${input("Email","email","email",'required autocomplete="email"')}<button class="btn">Send the link</button>${say}</form>`),
reset:t=>narrow("Choose a new password","You'll be signed out everywhere else.",`<form class="stack" data-form="reset" data-id="${esc(t)}">${newPass("New password")}<button class="btn">Save password</button>${say}</form>`),
verify:t=>narrow("Confirm your email","Enter the password you chose, and you're in.",`<form class="stack" data-form="verify" data-id="${esc(t)}">${input("Password","password","password",'required autocomplete="current-password"')}<button class="btn">Confirm and sign in</button>${say}</form><p class="actions"><a href="#forgot">I forgot my password</a></p>`),
account:()=>!ME?accountPages.signin():`<div class="wrap page">${head(`Hi, ${esc(ME.name)}`,esc(ME.email),`<p class="actions"><a class="btn ghost" href="#trips">My trips</a><a class="btn ghost" href="#saved">Saved places</a>${ME.staff?`<a class="btn ghost" href="/admin/">Business dashboard</a>`:""}<button class="linkish" data-act="signout">Sign out</button></p>`)}<h2>Your bookings</h2><div id="mybookings"><p class="sub">Loading</p></div>
<div class="two"><section><h2>Your details</h2><form class="stack" data-form="profile">${input("Your name","name","text",`required maxlength="80" autocomplete="name" value="${esc(ME.name)}"`)}${field("Home city",`<select name="city">${cityOpts(profile()?.city)}</select>`)}${field("Currency",`<select name="cur">${opts(Object.keys(RATES.r).sort(),currency)}</select>`)}<button class="btn">Save changes</button>${say}</form></section><section><h2>Change password</h2><form class="stack" data-form="password">${input("Current password","current","password",'required autocomplete="current-password"')}${newPass("New password")}<button class="btn ghost">Change password</button>${say}</form></section></div></div>`,
request:()=>{const t=curTrip();if(!t?.stops.length)return narrow("Ask us to book","Start with a trip.",`<a class="btn" href="#planner">Open the trip planner</a>`);
if(!ME)plainSet("wantsBooking",true);if(!ME)return narrow("Sign in to send your trip","We need to know who to send the quote to. Your trip stays saved.",`<p class="actions"><a class="btn" href="#register">Create an account</a><a class="btn ghost" href="#signin">Sign in</a></p>`);
const c=tripCost(t);return narrow("Ask us to book this trip","We check real prices and send you a quote. Nothing is booked and you pay nothing yet.",`<dl class="parts"><div><dt>Trip</dt><dd>${esc(t.name)}</dd></div><div><dt>Stops</dt><dd>${t.stops.map(x=>esc(byId(x.id).name)).join(", ")}</dd></div><div><dt>Length</dt><dd>${plural(c.nights??c.days.length,"night")}</dd></div><div><dt>Our estimate</dt><dd>${money(c.total)}</dd></div></dl>
<form class="stack" data-form="request">${input("Leaving on","date","date",`required min="${SITE.today}" value="${esc(t.date)}"`)}${input("Travellers","people","number",`required min="1" max="12" value="${esc(t.people)}"`)}${input("Phone (optional)","phone","tel",'maxlength="25" autocomplete="tel"')}${field("Anything we should know?",`<textarea name="notes" rows="4" maxlength="2000" placeholder="Flexible dates, room wishes, access needs"></textarea>`)}<p class="sub">Please don't send passport or card numbers here.</p><button class="btn">Send my request</button>${say}</form>`)},
booking:()=>`<div class="wrap page narrow" id="onebooking"><p class="sub">Loading your booking</p></div>`};
function accountRoute(route){
if(!SERVER.on)return null;
const [,name,rest]=route.match(/^(booking|verify|reset)-(.+)$/)||[null,route,""];
return Object.hasOwn(accountPages,name)?accountPages[name](rest):null}

function bookingHtml(b,cards,instructions){
const due=b.totals.due,live=["requested","quoted","confirmed"].includes(b.status);
return `${head(esc(b.title),`${esc(b.ref)}. ${dateText(b.start_date)} to ${dateText(b.end_date)}, ${plural(b.travellers,"traveller")}.`)}<p><span class="tag ${b.status==="confirmed"||b.status==="completed"?"live":""}">${STATUS[b.status]}</span></p>
${b.cancel_requested_at&&live?`<p class="notice">You've asked us to cancel. We'll confirm any fee and refund with you by email.</p>`:""}
${b.status==="requested"?`<p>We have your request and we're checking real prices. We'll email you when the quote is ready. Nothing is booked yet.</p>`:""}
${b.items.length?`<h2>${b.status==="quoted"?"Your quote":"What's included"}</h2><ul class="list">${b.items.map(i=>`<li><div class="grow"><h3>${esc(i.description)}</h3>${i.supplier_ref?`<p>Reference ${esc(i.supplier_ref)}</p>`:""}</div><div class="amount">${dollars(i.price_cents)}</div></li>`).join("")}</ul>`:""}
${b.price_cents&&b.status!=="cancelled"?`<dl class="parts"><div><dt>Total</dt><dd>${dollars(b.price_cents)}</dd></div><div><dt>Paid</dt><dd>${dollars(b.totals.paid)}</dd></div>${b.totals.refunded?`<div><dt>Refunded</dt><dd>${dollars(b.totals.refunded)}</dd></div>`:""}<div><dt>Left to pay</dt><dd>${dollars(due)}</dd></div></dl>`:""}
${b.status==="cancelled"?`<dl class="parts"><div><dt>Reason</dt><dd>${esc(b.cancel_reason)}</dd></div><div><dt>Cancellation fee</dt><dd>${dollars(b.cancel_fee_cents)}</dd></div><div><dt>Waiting to be refunded</dt><dd>${dollars(b.totals.refundable)}</dd></div><div><dt>Refunded</dt><dd>${dollars(b.totals.refunded)}</dd></div>${due?`<div><dt>Left to pay</dt><dd>${dollars(due)}</dd></div>`:""}</dl>`:""}
${b.status==="quoted"&&!b.accepted_at?`<p class="actions"><button class="btn" data-act="acceptquote" data-id="${esc(b.ref)}">Accept this quote</button></p>`:""}
${b.status==="quoted"&&b.accepted_at?`<p class="notice">You've accepted. We're booking everything now, and we'll email you once it's confirmed.</p>`:""}
${due&&(b.accepted_at||b.status!=="quoted")?`<h2>Pay</h2>${cards?`<button class="btn" data-act="paybooking" data-id="${esc(b.ref)}">Pay ${dollars(due)} by card</button><p class="sub">You pay on Stripe's secure page. We never see your card number.</p>`:""}${instructions?`<p style="white-space:pre-line">${esc(instructions)}</p>`:cards?"":`<p>We'll email you how to pay.</p>`}`:""}
${b.updates.length?`<h2>Updates</h2><ul class="list">${b.updates.map(u=>`<li><div class="grow"><h3>${{flight:"Flight",hotel:"Hotel",general:"Your trip"}[u.kind]}, ${dateText(u.created_at)}</h3><p style="white-space:pre-line">${esc(u.body)}</p></div></li>`).join("")}</ul>`:""}
<h2>Day by day</h2><ul class="plain">${b.itinerary.days.map((d,n)=>`<li><span>Day ${n+1}, ${esc(d.place)}</span><span>${esc(d.activities.join(", "))||"Free day"}</span></li>`).join("")}</ul>
${b.payments.length?`<h2>Payments</h2><ul class="list">${b.payments.map(p=>`<li><div class="grow"><h3>${esc(p.receipt)}</h3><p>${dateText(p.received_on)}, ${esc(p.method)}</p></div><div class="amount">${dollars(p.amount_cents)}</div></li>`).join("")}</ul>`:""}
${live&&!b.cancel_requested_at?`<details><summary>Cancel this ${b.status==="confirmed"?"booking":"request"}</summary><form class="stack" data-form="cancelbooking" data-id="${esc(b.ref)}">${input("Why are you cancelling?","reason","text",'required maxlength="300"')}<button class="btn ghost">${b.status==="confirmed"||b.totals.paid?"Ask to cancel":"Cancel it"}</button>${say}</form></details>`:""}<p class="actions"><a href="#account">All my bookings</a></p>`}

async function accountDrawn(route){
if(!SERVER.on)return;
const on=()=>current()===route,book=route.match(/^booking-(.+)$/);
if(book){const box=document.getElementById("onebooking");if(!ME){if(SITE.today)box.innerHTML=head("Sign in to see this booking","It's kept safe in your account.")+`<a class="btn" href="#signin">Sign in</a>`;return}
try{const r=await api("/bookings/"+encodeURIComponent(book[1]));if(on()&&box.isConnected)box.innerHTML=bookingHtml(r.booking,r.cards,r.instructions)}catch(e){if(box.isConnected)box.innerHTML=head("We couldn't open this booking",esc(e.message))+`<a class="btn" href="#account">My bookings</a>`}}
const list=document.getElementById("mybookings");
if(list)try{const {bookings:l}=await api("/bookings");if(list.isConnected)list.innerHTML=l.length?`<ul class="list">${l.map(b=>`<li><div class="grow"><h3><a href="#booking-${esc(b.ref)}">${esc(b.title)}</a></h3><p>${dateText(b.start_date)}, ${esc(b.ref)}</p></div><div class="amount">${b.price_cents?dollars(b.price_cents):""}<small>${STATUS[b.status]}</small></div></li>`).join("")}</ul>`:`<p class="empty">No bookings yet. Plan a trip, then ask us to book it.</p>`}catch(e){list.innerHTML=`<p class="empty">${esc(e.message)}</p>`}
}
async function accountStart(){
if(!SERVER.on)return;
document.getElementById("sells").textContent="Prices on the site are estimates. The price you pay is in the quote we send you.";
FAQ[1]=["Can I book on this site?","Yes. Plan a trip, then ask us to book it. We check real prices and send a quote. Nothing is booked until you accept and we confirm it with the airline or hotel's own reference."];
FAQ[2]=["Where is my trip saved?","In your account when you're signed in. If you aren't, it's saved in this browser only."];
try{const r=await api("/me");SITE=r;if(r.user){signedIn(r.user);await pullTrips(false);await pullSaved(false)}else if(store.get("unsynced",null)===false)signedOut()}catch(e){toast(e.message)}
const typing=document.activeElement?.closest?.("form");if(!typing)render(true)}

const send=(fn)=>async(f,o)=>{const b=f.querySelector("button:not([type=button])"),s=f.querySelector(".formsay");b.disabled=true;s.textContent="";try{await fn(f,o)}catch(e){s.textContent=e.message}finally{b.disabled=false}};
const sent=(t,p)=>{app.innerHTML=narrow(t,p,"");app.focus()};
// After signing in, carry on with the trip they were about to send
async function welcome(r){signedIn(r.user);await pullTrips(true);await pullSaved(true);go(store.get("wantsBooking",false)&&curTrip()?.stops.length?"request":"account")}
const accountForms=!SERVER.on?{}:{
login:send(async(f,o)=>welcome(await api("/login","POST",o))),
verify:send(async(f,o)=>welcome(await api("/verify","POST",{token:f.dataset.id,password:o.password}))),
register:send(async(f,o)=>{await api("/register","POST",o);sent("Check your email","We've sent a link to "+esc(o.email)+". Open it to finish setting up your account.")}),
forgot:send(async(f,o)=>{await api("/forgot","POST",o);sent("Check your email","If there's an account for "+esc(o.email)+", a link is on its way. It works for one hour.")}),
reset:send(async(f,o)=>{await api("/reset","POST",{token:f.dataset.id,password:o.password});ME=null;go("signin");toast("Password saved. Sign in with it now")}),
password:send(async(f,o)=>{await api("/password","PUT",o);f.reset();toast("Password changed")}),
profile:send(async(f,o)=>{await api("/profile","PUT",{name:o.name,home_city:o.city,currency:o.cur});ME={...ME,name:o.name,home_city:o.city};signedIn(ME);currency=o.cur;store.set("currency",currency);document.getElementById("cur").value=currency;render(true);toast("Details saved")}),
request:send(async(f,o)=>{const t={...curTrip(),date:o.date,people:+o.people},c=tripCost(t),end=new Date(Date.parse(o.date+"T12:00:00Z")+(c.nights??c.days.length)*864e5).toISOString().slice(0,10);
store.set("trips",trips().map(x=>x.id===t.id?t:x));
const r=await api("/bookings","POST",{title:t.name,start_date:o.date,end_date:end,travellers:t.people,phone:o.phone.trim()||null,notes:o.notes,estimate_cents:Math.round(c.total*100),itinerary:{from:t.from,style:STYLES[t.style].name,stops:t.stops.map(x=>({place:byId(x.id).name,nights:x.nights,stay:stayName(byId(x.id),x.stay)})),days:c.days.map(d=>({place:d.d.name,activities:d.acts.map(a=>a.t)}))}});
plainSet("wantsBooking",false);go("booking-"+r.ref);toast("Request sent")}),
cancelbooking:send(async(f,o)=>{const r=await api(`/bookings/${f.dataset.id}/cancel`,"POST",o);toast(r.result==="cancelled"?"Cancelled":"We've received your request");accountDrawn(current())})};
const tap=fn=>async b=>{b.disabled=true;try{await fn(b)}catch(e){toast(e.message)}finally{b.disabled=false}};
const accountActs=!SERVER.on?{}:{
signout:tap(async()=>{if(store.get("unsynced",false))await pushTrips();if(store.get("unsaved",false))await pushSaved();await api("/logout","POST",{});signedOut();go("home");toast("Signed out")}),
acceptquote:tap(async b=>{await api(`/bookings/${b.dataset.id}/accept`,"POST",{});await accountDrawn(current());toast("Quote accepted")}),
paybooking:tap(async b=>{location.href=(await api(`/bookings/${b.dataset.id}/pay`,"POST",{})).url})};
