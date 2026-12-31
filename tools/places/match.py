import pickle,collections,re,concurrent.futures as cf
from build_util import norm,km
from cities import C
WANT={"museum":["museum"],"beach":["beach"],"park":["park","garden","reserve"],"temple":["worship","shrine","religious","historic","palace","memorial"],"sight":["historic","monument","castle","palace","fort","bridge","memorial","museum"],"market":["market","shopping","mall"],"view":["historic","monument","bridge","mountain","lookout","park"],"hike":["park","trail","mountain","waterfall"],"wildlife":["zoo","aquarium","sanctuary","park","reserve"],"food":["restaurant","market","distillery","food","winery","brewery"],"night":["bar","club","music","nightlife","jazz"],"area":["plaza","historic","neighborhood","park"],"shop":["shop","mall","store"],"culture":["cultural","theatre","arts","museum","historic"],"water":["beach","diving","boat","water","park","waterfall","springs","swimming","lake"],"fun":["amusement","adventure","park","tour","attraction"]}
def one(a):
    (id,n),R,S=a;miss=[];got=[]
    idx=[(" "+norm(r["n"])+" ",[" "+norm(x)+" " for x in ([r["en"]] if r["en"] else [])+r["alt"]],r) for r in R]
    for name,kind,note,al in S:
        best=None
        for x in al:
            k=" "+norm(x)+" ";ks=k.strip();cj=not ks.isascii()
            for nm,alts,r in idx:
                if nm==k or k in alts: s=3
                elif nm.startswith(k) or nm.endswith(k): s=2-.012*(len(nm)-len(k))
                elif k in nm: s=1.6-.012*(len(nm)-len(k))
                elif cj and len(ks)>2 and ks in nm: s=1.5-.03*(len(nm)-len(k))
                else: continue
                h=" ".join(r["h"])+" "+(r["t"] or "");g=r["h"][0] if r["h"] else ""
                if any(w in h for w in WANT[kind]): s+=1.1
                elif g in("cultural_and_historic","arts_and_entertainment","geographic_entities","sports_and_recreation"): s+=.5
                elif g in("food_and_drink","shopping","travel_and_transportation","community_and_government"): s-=.4
                else: s-=1.2
                s+=r["c"]*.6+min(r["src"],3)*.12+(.15 if r["w"] else 0)
                if best is None or s>best[0]: best=(s,r)
        if best and best[0]>1.9: got.append((name,kind,note,best[1],round(best[0],2)))
        else: miss.append((id+'/'+n,name,best and (round(best[0],2),best[1]["n"],best[1]["t"])))
    return (id,n),got,miss
if __name__=="__main__":
    seeds,rows=pickle.load(open("rows.pkl","rb"));res={};miss=[]
    with cf.ProcessPoolExecutor(4) as e:
        for k,g,m in e.map(one,[(k,R,seeds[k]) for k,R in rows.items()]): res[k]=g;miss+=m
    pickle.dump(res,open("match.pkl","wb"))
    print(sum(map(len,res.values())),"matched",len(miss),"missed")
    for x in miss: print(x)
    print("---low")
    for k,g in res.items():
        for a,b,c,r,s in g:
            if s<3.1: print(k[1],"|",a,b,"->",r["n"],r["t"],s)
