import pyarrow.parquet as pq,pyarrow.compute as pc,json,re,math,unicodedata,collections,sys,os
from cities import C,HOME
from world import read
def norm(s):
    s=unicodedata.normalize("NFKD",s.replace("đ","d").replace("Đ","D").replace("ı","i").replace("ø","o").replace("’","'"));s="".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^\w]+"," ",s).strip()
seeds=collections.defaultdict(list);city=None
for f in("seeds1.txt","seeds2.txt","seeds3.txt"):
    for l in open(f):
        l=l.strip()
        if l.startswith("@"): city=l[1:]
        elif l: p=l.split("|");seeds[(HOME[city],city)].append((p[0],p[1],p[2],[p[0]]+(p[3].split(";") if len(p)>3 else [])))
for x in read():
    for c in x["cities"]: seeds[(x["id"],c["n"])]=c["see"]
import numpy as np,concurrent.futures as cf
KEEP={"cultural_and_historic","arts_and_entertainment","geographic_entities","sports_and_recreation","travel_and_transportation","community_and_government","food_and_drink","shopping","lodging"}
import pickle
def km(a,b,c,d):
    r=math.pi/180;x=math.sin((c-a)*r/2)**2+math.cos(a*r)*math.cos(c*r)*math.sin((d-b)*r/2)**2;return 12742*math.asin(math.sqrt(x))

T=pq.read_table("places.parquet",columns=["names","taxonomy","confidence","websites","addresses","operating_status","bbox","socials","sources"]).combine_chunks()
top=pc.list_element(pc.struct_field(T["taxonomy"].combine_chunks().filter(pc.is_valid(pc.struct_field(T["taxonomy"],"primary")).combine_chunks()),"hierarchy"),0)
T=T.filter(pc.is_valid(pc.struct_field(T["taxonomy"],"primary")));T=T.filter(pc.is_in(top,value_set=__import__("pyarrow").array(sorted(KEEP)))).combine_chunks();print(T.num_rows,"kept",flush=True)
X=pc.struct_field(T["bbox"],"xmin").to_numpy();Y=pc.struct_field(T["bbox"],"ymin").to_numpy()
def one(k):
    id,n,la,lo,r=k
    if 1:
        dy=r/111;dx=dy/math.cos(math.radians(la));m=np.nonzero((abs(X-lo)<dx)&(abs(Y-la)<dy))[0]
        rows=[]
        for q in T.take(m).to_pylist():
            if not q["names"] or not q["names"]["primary"] or (q["operating_status"] or "").endswith("closed"):continue
            t=q["taxonomy"] or {};a=(q["addresses"] or [{}])[0] or {}
            cm=dict(q["names"]["common"] or [])
            rows.append(dict(n=q["names"]["primary"].strip(),en=cm.get("en"),alt=list(cm.values()),t=t.get("primary"),h=t.get("hierarchy") or [],c=q["confidence"],w=(q["websites"] or [None])[0],a=a.get("freeform"),loc=a.get("locality"),la=round(q["bbox"]["ymin"],5),lo=round(q["bbox"]["xmin"],5),s=len(q["socials"] or []),src=len({s["dataset"] for s in q["sources"]})))
        return (id,n),rows
if __name__=="__main__":
    with cf.ProcessPoolExecutor(4,mp_context=__import__("multiprocessing").get_context("fork")) as e: out=dict(e.map(one,[(i,*c) for i,l in C.items() for c in l]))
    pickle.dump((dict(seeds),out),open("rows.pkl","wb"));print(sum(map(len,out.values())))
