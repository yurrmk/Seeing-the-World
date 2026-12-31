# The nearest airport with scheduled flights, from OurAirports (airports.csv, public domain).
# Big airports count as nearer, because that's where most flights land.
import csv,os
from build_util import km
F=os.environ.get("AIRPORTS","airports.csv");ROWS=[]
if os.path.exists(F):
    for r in csv.DictReader(open(F,encoding="utf8")):
        if r["scheduled_service"]=="yes" and len(r["iata_code"])==3: ROWS.append((r["iata_code"],r["municipality"] or r["name"],r["iso_country"],float(r["latitude_deg"]),float(r["longitude_deg"]),r["type"],r["name"]))
FIX={}
for l in open("air.txt",encoding="utf8"):
    if l.strip(): c,a=l.strip().split("|");FIX[tuple(c.split("/",1))]=a
def nearest(id,city,la,lo):
    if (id,city) in FIX: return FIX[(id,city)]
    return min(ROWS,key=lambda r:km(la,lo,r[3],r[4])+dict(large_airport=0,medium_airport=20).get(r[5],70))[0]
