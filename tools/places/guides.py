"""Writes the countries in world/*.txt into js/destinations.js. Entries already there and not in world/ are kept.
Run from tools/places: python3 guides.py"""
import json,os,sys
from world import read
HERE=os.path.dirname(os.path.abspath(__file__));SITE=os.environ.get("SITE",os.path.join(HERE,"..",".."));JS=os.path.join(SITE,"js","destinations.js")
CHECKED="31 December 2026"
M="January February March April May June July August September October November December".split()
UK_ALL="afghanistan belarus burkina-faso haiti iran mali niger south-sudan syria yemen russia cuba".split()
THE={"central-african-republic","comoros","republic-of-the-congo","democratic-republic-of-the-congo","maldives","netherlands","philippines","seychelles","solomon-islands","marshall-islands","united-arab-emirates","faroe-islands","falkland-islands","british-virgin-islands","us-virgin-islands","cayman-islands","cook-islands","northern-mariana-islands","turks-and-caicos","cocos-islands","pitcairn-islands","isle-of-man"}
def the(x): return ("the " if x["id"] in THE and not x["name"].lower().startswith("the ") else "")+x["name"]
PART={
"cameroon":"Some regions, including the North-West, South-West and Far North, have armed conflict. Check which areas are advised against.",
"mozambique":"Parts of Cabo Delgado in the north have attacks by armed groups. Check which areas are advised against.",
"togo":"The far north, near Burkina Faso, is advised against because of armed groups. Check the latest map.",
"bangladesh":"The Chittagong Hill Tracts are advised against, and protests can turn violent. Check the latest advice.",
"philippines":"Parts of Mindanao and the Sulu islands are advised against. The places in this guide are far from there.",
"cambodia":"Fighting broke out along the border with Thailand in 2025. Check advice before going near it.",
"malaysia":"The islands and coast of eastern Sabah have a kidnapping risk. Check the latest advice before you go there.",
"china":"Local laws are enforced strictly and exit bans happen. Read the latest advice before you go.",
"el-salvador":"The country has been under emergency powers, with wide police powers of arrest. Carry identification and read the latest advice.",
"ecuador":"Gang violence affects parts of the coast, including Guayaquil. Check which areas are advised against.",
"western-sahara":"The territory is disputed and mostly run by Morocco. Land mines are a danger away from main roads, and governments give limited help here.",
"moldova":"Governments advise against travel to Transnistria, which Moldova doesn't control.",
"svalbard":"Polar bears live here. Outside the settlements you need an armed guide, so book tours rather than walk out alone.",
"turks-and-caicos":"Bringing in a single bullet, even by mistake, can mean prison. Check every bag before you fly. Take care at night in Providenciales.",
"new-caledonia":"There was serious unrest in 2024. Check the latest advice before you book.",
"tokelau":"There's no airport. A ship sails from Apia in Samoa, takes a day or more, and you need a permit first. Our costs leave out the ship's fare, so ask for it and add it.",
"pitcairn-islands":"There's no airport. A supply ship sails from the Gambier Islands in French Polynesia, with few places and a permit to arrange first. Our costs leave out the ship's fare, so ask for it and add it.",
"antarctica":"You go by expedition ship, usually from Ushuaia in Argentina. The daily costs here cover the ship, meals and landings. Allow at least ten nights, because the crossing takes about two days each way. Weather decides where you land, and you need insurance that covers evacuation."}
def warn(x):
    f=x["flag"];i=x["id"];n=the(x);see=f" Checked {CHECKED}, and it can change fast, so read the latest advice."
    if "!4K" in f: return f"The US and UK governments advise against travel to North Korea, and US passports can't be used there without special permission. When it's open, you can only visit on a guided tour.{see}",True
    if "!4P" in f: return f"The US government says do not travel to Gaza, and to reconsider travel to the West Bank, where the places in this guide are.{see}",True
    if "!4" in f:
        uk=" The UK also advises against all travel there." if i in UK_ALL else ""
        return f"The US government currently says do not travel to {n}.{uk} Most travel insurance won't cover you.{see}",True
    if "!3I" in f: return f"The US government currently says to reconsider travel to Israel, because of conflict and terrorism. Some areas are advised against completely.{see}",False
    if "!3" in f: return f"The US government currently says to reconsider travel to {n}.{see}",False
    return PART.get(i),False
def when(ms):
    if len(ms)==12: return "Any time of year"
    s=set(ms);runs=[]
    for m in sorted(s):
        if (m-2)%12+1 in s: continue
        e=m
        while e%12+1 in s: e=e%12+1
        runs.append((m,e))
    runs.sort(key=lambda r:ms.index(r[0]) if r[0] in ms else 0)
    t=", ".join(M[a-1] if a==b else f"{M[a-1]} to {M[b-1]}" for a,b in runs)
    return t
KIND={"market":"join","culture":"join","night":"join","food":"eat","hike":"move","water":"move","fun":"move"}
SAFARI="botswana namibia zambia zimbabwe tanzania uganda rwanda malawi eswatini madagascar gabon republic-of-the-congo".split()
SKI="andorra austria switzerland liechtenstein".split()
def beds(x,places):
    i=x["id"];st=[s["k"] for c in places.values() for s in c["stay"]];isl=x["region"] in("Caribbean","Oceania") or i in("maldives","seychelles","mauritius","philippines","cape-verde","comoros","sao-tome-and-principe")
    if i=="antarctica": return ["A shared cabin on a simpler ship.","A twin cabin with a window.","A balcony suite on a small ship."]
    if i in("tokelau","pitcairn-islands"): return ["A homestay arranged through the island office.","A homestay with meals.","There's no luxury here. Pay for the boat and a private guide."]
    ho=st.count("hostel")>1;lux="hotel5" in st;res="resort" in st
    a=("Hostels" if ho else "Guesthouses")+(", local boats" if isl else ", local buses")+" and market food."
    b="Small hotels, "+("a hire car" if x["region"] in("Europe","Oceania","Caribbean","North America") else "a driver now and then")+" and good local restaurants."
    c="A private safari lodge with your own guide." if i in SAFARI else "A slope-side hotel, spa time and private guides." if i in SKI else "A beach resort, boat trips and private transfers." if res and isl else "Five-star hotels, private transfers and guides." if lux else "The best rooms in town, with a private driver and guide."
    return [a,b,c]
def acts(x):
    top=[s for r in range(6) for c in x["cities"] for s in c["see"][r:r+1]][:8];o=[]
    see=[];oth=[]
    for n,k,d,_ in top: (see if KIND.get(k,"see")=="see" else oth).append([KIND.get(k,"see"),n,d+("" if d[-1:] in ".!?" else ".")])
    food=["eat","Taste your way around",x["F"]];go=[["move",g[0].upper()+g[1:].rstrip("."),""] for g in x["G"]];fest=["join","Catch a celebration",x["J"]]
    q=[see[:1],[food],go[:1],oth[:1],see[1:2],[fest],see[2:3],go[1:],oth[1:2],see[3:],oth[2:]]
    return [a for l in q for a in l]
def build():
    old=[json.loads(l.strip().rstrip(",")) for l in open(JS,encoding="utf8") if l.startswith('  {"id"')];world=read();ids={x["id"] for x in world};new=[]
    for x in world:
        P=json.load(open(os.path.join(SITE,"places",x["id"]+".json"),encoding="utf8"));c=x["cities"][0];w,av=warn(x)
        d=dict(id=x["id"],name=x["name"],region=x["region"],lat=round(c["la"],2),lon=round(c["lo"],2),cur=x["cur"],gov=x["gov"],months=x["months"],port=c["n"],cities=[y["n"] for y in x["cities"]],capital=x["capital"],money=x["money"],lang=x["lang"],when=when(x["months"]),line=x["L"],food=x["F"],manners=x["M"],stay=beds(x,P),cost=x["cost"],acts=acts(x))
        if "1" in x["flag"].split("!")[0]: d["one"]=True
        isle=[y["n"] for y in x["cities"] if y["isle"]]
        if isle: d["apart"]=isle
        if "!K" in x["flag"]: d["ship"]="supply"
        if "!A" in x["flag"]: d["ship"]="cruise"
        if w: d["warn"]=w
        if av: d["avoid"]=True
        elif "!3" in x["flag"]: d["care"]=True
        new.append(d)
    keep=[d for d in old if d["id"] not in ids]
    head="// Every destination. Costs are rough US dollars per person per day without flights: [backpacking, balanced, luxury].\n// acts: [kind, title, note]. months: the best months to visit. gov: page name on gov.uk's travel advice.\n// one: small enough to see from one base. apart: towns on another island. ship: reached only by sea. care: the US says to reconsider travel. avoid: under a \"do not travel\" warning.\n"
    tail=open(JS,encoding="utf8").read().split("\n];",1)[1]
    open(JS,"w",encoding="utf8").write(head+"const DESTINATIONS=[\n"+",\n".join("  "+json.dumps(d,ensure_ascii=False,separators=(",",":")) for d in keep+new)+"\n];"+tail)
    print(len(keep),"kept",len(new),"written")
if __name__=="__main__": build()
