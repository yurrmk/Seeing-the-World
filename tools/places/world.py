# Reads the country guides in world/*.txt. See README.md for the format.
import glob,os,re
KIND=dict(m="museum",s="sight",t="temple",p="park",b="beach",k="market",v="view",h="hike",w="wildlife",o="water",n="night",a="area",S="shop",f="fun",c="culture",e="food")
def read(folder=os.path.join(os.path.dirname(os.path.abspath(__file__)),"world")):
    out=[]
    for f in sorted(glob.glob(folder+"/*.txt")):
        for l in open(f,encoding="utf8"):
            l=l.rstrip("\n")
            if not l: continue
            t,b=l[0],l[1:]
            if t=="=":
                p=(b.split("|")+[""]*3)[:12];x=dict(id=p[0],name=p[1],region=p[2],cur=p[3],gov=p[4],months=[int(m) for m in p[5].split()],cost=[int(c) for c in p[6].split("/")],capital=p[7],money=p[8],lang=p[9],flag=p[10],cities=[]);out.append(x)
            elif t in "LFMJ": x[t]=b.strip()
            elif t=="G": x[t]=[s.strip() for s in b.split(";")]
            elif t=="*":
                p=b.split("|");n=p[0];la,lo,r=map(float,p[1].split(","));see=[]
                for s in p[2:]:
                    q=s.split("~");see.append((q[0],KIND[q[1]],q[2],[q[0]]+[a for a in(q[3].split(";") if len(q)>3 else []) if a]))
                x["cities"].append(dict(n=n.lstrip("^"),isle=n[0]=="^",la=la,lo=lo,r=r,see=see))
            else: raise SystemExit("bad line "+l)
    return out
