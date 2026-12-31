# Corrects sights that the map data puts in the wrong spot (moves.txt), and removes made-up positions:
# a sight we only know is somewhere near a town gets no position, so the planner shows no distance for it.
import json,os,collections,math
OUT=os.environ.get("OUT",os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../places"))
M=collections.defaultdict(dict)
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"moves.txt"),encoding="utf8"):
    c,n,p=l.strip().split("|");M[c][n]=tuple(map(float,p.split(",")))
loose=[]
for f in sorted(os.listdir(OUT)):
    if f=="airports.json": continue
    p=f"{OUT}/{f}";d=json.load(open(p,encoding="utf8"));ch=False
    for c,x in d.items():
        want=M.pop(f"{f[:-5]}/{c}",{})
        for s in x["see"]:
            if s["n"] in want: s["la"],s["lo"]=want.pop(s["n"]);s["approx"]=1;s.pop("a",None);ch=True
            elif s.get("approx") and (s.get("la"),s.get("lo"))==(x["la"],x["lo"]): del s["la"],s["lo"];loose.append(f"{f[:-5]}/{c}: {s['n']}");ch=True
        assert not want,(f,c,want)
    if ch: json.dump(d,open(p,"w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
assert not M,M
print(len(loose),"without a position:","; ".join(loose))
