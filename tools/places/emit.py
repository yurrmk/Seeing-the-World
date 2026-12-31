import pickle,json,os,re,collections,unicodedata,concurrent.futures as cf,sys
from build_util import norm,km
from cities import C,HOME
from nat import W as NATW
from airports import nearest
OUT=os.environ.get("OUT",os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../places"))
man={}
for l in open("manual.txt"):
    c,n,p=l.strip().split("|");k=tuple(c.split("/",1)) if "/" in c else (HOME[c],c);man[(k,n)]=tuple(map(float,p.split(",")))
WA=set()
for i in range(32,383): WA.add(chr(i))
WA|=set("’‘“”–—•·ơƠưƯșțȘȚ")
def latin(s): return all(c in WA or 0x1E00<=ord(c)<=0x1EFF for c in s)
def web(u):
    if not u: return None
    u=u.strip().replace("http://","https://",1)
    if not re.match(r"^https://[\w.-]+\.[a-z]{2,}(/[^\s\"'<>]*)?$",u,re.I) or len(u)>110: 
        m=re.match(r"^(https://[\w.-]+\.[a-z]{2,})/",u,re.I); u=m.group(1)+"/" if m else None
    if u: u=u.split("?")[0]
    if u and re.search(r"booking\.com|agoda|tripadvisor|expedia|hotels\.com|airbnb|facebook|instagram|linktr|bit\.ly|business\.site|google\.|wa\.me|hostelworld|trivago|vrbo|twitter|tiktok",u): return None
    return u
CUI={"seafood":"Seafood","vegetarian":"Vegetarian","vegan":"Vegan","barbecue":"Barbecue","street":"Street food","noodle":"Noodles","ramen":"Ramen","sushi":"Sushi","pizza":"Pizza","taco":"Tacos","tapas":"Tapas","soup":"Soup","breakfast":"Breakfast","bistro":"Bistro","curry":"Curry","dim_sum":"Dim sum"}
NAT={"japan":["japanese","ramen","sushi","izakaya","udon","soba","tempura","yakitori"],"italy":["italian","pizza","trattoria"],"france":["french","bistro","brasserie"],"morocco":["moroccan","african"],"kenya":["african","kenyan"],"thailand":["thai"],"peru":["peruvian","latin"],"mexico":["mexican","taco"],"greece":["greek","mediterranean"],"brazil":["brazilian"],"spain":["spanish","tapas"],"portugal":["portuguese"],"vietnam":["vietnamese","noodle"],"indonesia":["indonesian"],"egypt":["egyptian","middle_eastern"],"colombia":["colombian","latin"],"turkey":["turkish","kebab"],"india":["indian"],"south-korea":["korean"],"argentina":["argentine","steak"],"croatia":["croatian","mediterranean","seafood"],"nepal":["nepalese","himalayan","momo"],"united-kingdom":["british","pub","fish_and_chips"],"united-arab-emirates":["emirati","middle_eastern","lebanese"],"cuba":["cuban"],"dominican-republic":["dominican"],"jamaica":["jamaican","caribbean"],"iceland":["icelandic","scandinavian","seafood"]}
CHAIN=re.compile(r"uber eats|applebee|denny.?s|\bihop\b|little caesar|tony roma|mcdonald|burger king|kfc|subway|starbucks|domino|pizza hut|papa john|wendy|dunkin|costa coffee|taco bell|popeyes|hard rock|chipotle|five guys|pret a manger|nando|tim horton|jollibee|sukiya|yoshinoya|7-eleven|canteen|cafeteria|catering|delivery|cloud kitchen|test|closed|cerrado|ghost|supermarket|hospital|\bllc\b|\bltd\b|s\.a\.|school|university|office|wholesale",re.I)
LUX=re.compile(r"\b(four seasons|ritz|mandarin oriental|st\.? regis|park hyatt|waldorf|peninsula|shangri-?la|aman|rosewood|raffles|fairmont|sofitel|bvlgari|bulgari|belmond|oberoi|taj|leela|jw marriott|conrad|six senses|one&only|banyan tree|anantara|intercontinental|grand hyatt|w hotel|kempinski|langham|sandals|jumeirah|capella|edition|le méridien|hoshinoya|dorchester|savoy|claridge|gran meliá|palace hotel|luxury collection|curtain bluff|jade mountain|ladera|spice island|sandy lane)\b",re.I)
BUD=re.compile(r"\b(ibis|motel|super 8|travelodge|premier inn|easyhotel|oyo|red planet|formule|f1|days inn|econo|reddoorz|zostel|toyoko inn|apa hotel|super hotel|b&b hotel|hotel f1|tune hotel|budget|economy|capsule|fabhotel|treebo|generator|a&o|holiday inn express|hop inn|zleep|capital o)\b",re.I)
BADST=re.compile(r"\b(llc|ltd|inc|office|restaurant|spa|gym|casino|wedding|banquet|parking|event|training|corporate|love|by the hour|hourly|massage|bar|pool|conference|ballroom|apartments? for sale|real estate|realty|rental|rentals|management|villas? for|closed|staff|dorm |student|residence hall|lounge|club|cafe|café|agency|travel|tour|tours|association|supply|temp|test)\b",re.I)
HOSTBAD=re.compile(r"\b(hotel|resort|suites|apartments?)\b",re.I)
EXTRA={"museum":("museum",{"museum","history_museum","art_museum","science_museum","modern_art_museum","contemporary_art_museum","design_museum"}),"wildlife":("wildlife",{"zoo","aquarium","wildlife_sanctuary","nature_reserve"}),"hike":("hike",{"hiking_trail"}),"tour":("tour",{"tour_operator","walking_tour","food_tour","bike_tour","sightseeing_tour_agency","boat_tour","hot_air_balloons_tour"}),"water":("water",{"scuba_diving_center","diving_center","surfing","canoe_and_kayak_hire_service","kiteboarding","paddleboarding_center","rafting_kayaking_area","sailing_club"}),"fun":("fun",{"adventure_sports_center","amusement_park","water_park","atv_rental_tour","rock_climbing_spot","horseback_riding_service","sky_diving"}),"park":("park",{"botanical_garden"}),"night":("night",{"jazz_and_blues_venue","music_venue","salsa_club"}),"culture":("culture",{"cultural_center","opera_and_ballet","theatre_venue"})}
TOURBAD=re.compile(r"visa|ticket|cargo|rent|umrah|hajj|consult|corporate|immigration|transfer|airport|limo|taxi|logistic|insurance",re.I)
W_ONLY=os.environ.get("PLACES")=="world"
# In world/*.txt countries an extra place must also say what it is in its own name.
NAMED={"water":re.compile(r"div(e|ing|er)|surf|kayak|kajak|canoe|\bsup\b|snork|tauch|plong|buceo|scuba|sail|segel|raft|boat|kite|paddle|canyon",re.I),"fun":re.compile(r"climb|kletter|boulder|escalad|kart|zip|sky|paraglid|parapent|escape|park|adventure|bungee|trampo|canyon|horse|ranch|quad|safari|balloon|bowling|laser|arcade",re.I),"park":re.compile(r"garden|garten|jard|giardin|botan|park|ogród|zahrad|tuin|have\b",re.I)}
def addr(r):
    a=(r["a"] or "").strip(" ,");l=(r["loc"] or "").strip()
    s=", ".join(x for x in(a,l) if x and latin(x)); return s[:70] or None
def one(x):
    (id,n),R,M=x;la,lo,rad=next((a,b,c) for m,a,b,c in C[id] if m==n);see=[];used=set()
    def pack(r,**k):
        o={"n":k.pop("n",r["n"]),"la":round(r["la"],4),"lo":round(r["lo"],4),**k}
        if web(r["w"]): o["w"]=web(r["w"])
        if addr(r): o["a"]=addr(r)
        return o
    for name,kind,note,r,s in M:
        if ((id,n),name) in man: continue
        o=pack(r,n=name,k=kind,d=note,top=1)
        if s<3.1: o.pop("w",None);o.pop("a",None)
        see.append(o);used.add(norm(name));used.add(norm(r["n"]));used.update(norm(z) for z in r["alt"])
    for (c,name),(a,b) in man.items():
        if c==(id,n):
            sd=[z for z in SEEDS[(id,n)] if z[0]==name][0];used.add(norm(name));see.append({"n":name,"la":a,"lo":b,"k":sd[1],"d":sd[2],"top":1,"approx":1})
    miss=[z for z in SEEDS[(id,n)] if norm(z[0]) not in used]
    while miss and len(see)<6:   # written by hand but not on the map: kept, placed at the town
        z=miss.pop(0);used.add(norm(z[0]));see.append({"n":z[0],"la":la,"lo":lo,"k":z[1],"d":z[2],"top":1,"approx":1})
    def disp(r):
        for v in ([r["en"]] if r["en"] else [])+[r["n"]]:
            if v and latin(v) and 3<len(v)<=48 and not v.isupper() or (v and v.isupper() and latin(v) and len(v)<7): return v.replace("  "," ")
            if v and v.isupper() and latin(v) and len(v)<=40: return v.title()
    def q(r): return r["c"]+(.18 if web(r["w"]) else 0)+.08*min(r["src"],3)+(.05 if r["s"] else 0)+(.05 if addr(r) else 0)-.012*min(8,km(la,lo,r["la"],r["lo"]))
    def pick(f,count,extra=lambda r:0,minq=0,spread=None):
        c=[]
        for r in R:
            v=f(r)
            if v is None or v is False: continue
            nm=disp(r)
            if not nm: continue
            c.append((q(r)+extra(r),nm,r,v))
        c.sort(key=lambda t:-t[0]);o=[];cell=collections.Counter()
        for s,nm,r,v in c:
            if s<minq or norm(nm) in used or norm(nm).replace(" ","") in used: continue
            if spread:
                g=(round(r["la"]/.012),round(r["lo"]/.012))
                if cell[g]>=spread: continue
                cell[g]+=1
            used.add(norm(nm));used.add(norm(nm).replace(" ",""));o.append((nm,r,v))
            if len(o)>=count: break
        return o
    for key,(kind,ts) in EXTRA.items():
        need={"tour":5,"water":5,"museum":4,"fun":4,"night":4,"culture":2}.get(key,2)
        def f(r):
            if r["t"] not in ts or CHAIN.search(r["n"]): return None
            if key=="tour" and (TOURBAD.search(r["n"]) or not re.search(r"tour|walk|excursion|adventure|trek|safari|cruise|bike|trip|explor",r["n"],re.I) or not web(r["w"])): return None
            if key in("water","fun","night") and not web(r["w"]): return None
            if key=="night" and not re.search(r"jazz|blues|live|music|salsa|tango|fado|flamenco|samba|rock|club",r["n"],re.I): return None
            if key=="culture" and not re.search(r"theat|teat|opera|ópera|puppet|dance|ballet|noh|kabuki",r["n"],re.I): return None
            if key=="hike" and re.search(r"treks?\b|expedition|agency|adventure|tour|llc|guide",r["n"],re.I): return None
            if key=="hike" and not re.search(r"trail|path|falls|hike|national park|parque nacional|sendero|reserve",r["n"],re.I): return None
            if key=="museum" and not re.search(r"muse|musé|galler|galer|house|casa",r["n"],re.I): return None
            if W_ONLY and key in NAMED and not NAMED[key].search(r["n"]): return None
            return kind
        for nm,r,k in pick(f,need,minq=.95 if key!="beach" else .8): see.append(pack(r,n=nm,k=k))
    nat=NAT.get(id) or NATW.get(id) or ["caribbean","seafood"]
    def fe(r):
        t=r["t"] or ""
        if not r["h"] or r["h"][0]!="food_and_drink" or "fast_food" in t or CHAIN.search(r["n"]): return None
        if t in("restaurant","cafe","bistro","food_court","street_vendor","brasserie") or "restaurant" in t or t in("gastropub","food_stand","pub"): 
            if any(x in t for x in nat): return ("local",t)
            return ("any",t)
    def ex(r): return (.5 if any(x in (r["t"] or "") for x in nat) else 0)-(.35 if (r["t"] in("cafe",)) else 0)+(.1 if "vegetarian" in (r["t"] or "") else 0)
    eat=[]
    for nm,r,(w,t) in pick(fe,26,ex,.9,3 if len(R)>3000 else 6):
        c=t.replace("_restaurant","").replace("_"," ").capitalize();o=pack(r,n=nm,k=c if c not in("Restaurant",) else "Restaurant");eat.append(o)
    stay=[]
    def ty(want):
        def f(r):
            t=r["t"];nm=r["n"]
            if not r["h"] or r["h"][0]!="lodging" or BADST.search(nm): return None
            if want=="hostel": return t=="hostel" and not HOSTBAD.search(nm)
            if want=="guesthouse": return t in("bed_and_breakfast","guest_house","inn","cottage") or bool(re.search(r"guest ?house|homestay|b&b|pension|casa particular|riad|ryokan|minshuku|posada|pousada|hanok",nm,re.I) and t!="hostel")
            if want=="hotel5": return not re.search(r"hostel|freud|ibis|guest|b&b|backpack",nm,re.I) and bool(LUX.search(nm)) and t in("hotel","resort","beach_resort","lodging","lodge")
            if want=="budget": return bool(BUD.search(nm)) and t in("hotel","motel","lodging")
            if want=="boutique": return bool(re.search(r"boutique",nm,re.I))
            if want=="villa": return t=="service_apartment" or (t=="holiday_rental_home" and bool(web(r["w"]))) or bool(re.search(r"\bapartments?\b|\bsuites? & |aparthotel|villas?\b",nm,re.I))
            if want=="resort": return t in("resort","beach_resort") and bool(re.search(r"resort|spa\b|beach|lodge|club med|eco|bay|island",nm,re.I))
            if want=="hotel3": return t=="hotel" and bool(web(r["w"]))
        return f
    for w,c,mq in(("hotel5",8,.7),("boutique",6,.7),("hostel",8,.8),("guesthouse",8,.8),("budget",7,.8),("villa",7,.8),("resort",7,.9),("hotel3",14,1)):
        for nm,r,_ in pick(ty(w),c,lambda r:0,mq): stay.append(pack(r,n=nm,k=w))
    if len(stay)<8:   # small places: any lodging the map knows, still by its own name
        def low(r):
            t=r["t"] or ""
            if not r["h"] or r["h"][0]!="lodging" or BADST.search(r["n"]): return None
            return "hostel" if t=="hostel" else "guesthouse" if t in("bed_and_breakfast","guest_house","inn","cottage","holiday_rental_home","campground","lodge") else "resort" if "resort" in t else "hotel3"
        for nm,r,w in pick(low,12-len(stay),lambda r:0,.35): stay.append(pack(r,n=nm,k=w))
    for l in open("stay.txt",encoding="utf8"):
        c,nm,w,p=l.strip().split("|")
        if c==id+"/"+n: a,b=map(float,p.split(","));stay.append({"n":nm,"la":a,"lo":b,"k":w,"approx":1})
    if len(eat)<8:
        for nm,r,(w,t) in pick(fe,14-len(eat),ex,.35): eat.append(pack(r,n=nm,k=t.replace("_restaurant","").replace("_"," ").capitalize()))
    return id,n,{"la":la,"lo":lo,"see":see,"eat":eat,"stay":stay}
if __name__=="__main__":
    seeds,rows=pickle.load(open("rows.pkl","rb"));SEEDS=seeds;M=pickle.load(open("match.pkl","rb"))
    out=collections.defaultdict(dict)
    drop={tuple(l.strip().replace("/","|",1).split("|")) for l in open("drop.txt") if l.strip()}
    M={k:[x for x in v if (*k,x[0]) not in drop] for k,v in M.items()}
    with cf.ProcessPoolExecutor(4,mp_context=__import__("multiprocessing").get_context("fork")) as e:
        for id,n,o in e.map(one,[(k,R,M[k]) for k,R in rows.items()]): out[id][n]=o
    os.makedirs(OUT,exist_ok=True)
    for id,o in out.items():
        try: old={c:v["air"] for c,v in json.load(open(f"{OUT}/{id}.json")).items()}
        except FileNotFoundError: old={}
        for c in o: o[c]={"air":old.get(c) or nearest(id,c,o[c]["la"],o[c]["lo"]),**o[c]}
    for id,o in out.items(): json.dump(o,open(f"{OUT}/{id}.json","w"),ensure_ascii=False,separators=(",",":"))
    tot=collections.Counter()
    for id,o in out.items():
        for n,p in o.items():
            tot["see"]+=len(p["see"]);tot["eat"]+=len(p["eat"]);tot["stay"]+=len(p["stay"])
            if len(p["see"])<12 or len(p["eat"])<10 or len(p["stay"])<12: print("thin",n,len(p["see"]),len(p["eat"]),len(p["stay"]))
    print(tot)
