import pickle,os,math,pyarrow as pa,pyarrow.compute as pc,pyarrow.fs as fs,pyarrow.parquet as pq,concurrent.futures as c
from cities import C
s3=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=os.environ["HTTPS_PROXY"],tls_ca_file_path=os.path.expanduser("~/.ccr/ca-bundle.crt"))
meta=pickle.load(open("meta.pkl","rb"));boxes=[];need={}
for id,l in C.items():
  for n,la,lo,r in l:
    dy=r/111;dx=r/111/max(.2,math.cos(math.radians(la)));b=(lo-dx,la-dy,lo+dx,la+dy);boxes.append((id,n,b))
    for f,i,rows,s in meta:
      if s["xmin"][0]<=b[2] and s["xmax"][1]>=b[0] and s["ymin"][0]<=b[3] and s["ymax"][1]>=b[1]: need.setdefault((f,i),[]).append(b)
print(len(boxes),"cities",len(need),"row groups",flush=True)
cols=["id","names","categories","taxonomy","basic_category","confidence","websites","addresses","operating_status","brand","bbox","sources","socials"]
def get(k):
  for t in range(4):
    try:
      T=pq.ParquetFile(s3.open_input_file(k[0]));T=T.read_row_group(k[1],columns=[x for x in cols if x in T.schema_arrow.names]);break
    except Exception as e:
      if t==3: raise
  x=pc.struct_field(T["bbox"],"xmin");y=pc.struct_field(T["bbox"],"ymin");m=None
  for b in need[k]:
    q=pc.and_(pc.and_(pc.greater(x,b[0]),pc.less(x,b[2])),pc.and_(pc.greater(y,b[1]),pc.less(y,b[3])));m=q if m is None else pc.or_(m,q)
  m=pc.and_(m,pc.greater(T["confidence"],.55));return T.filter(m)
out=[]
with c.ThreadPoolExecutor(6) as e:
  for n,t in enumerate(e.map(get,need)):
    out.append(t)
    if n%40==0:print(n,sum(x.num_rows for x in out),flush=True)
T=pa.concat_tables(out);pq.write_table(T,"places.parquet",compression="zstd");print(T.num_rows,T.schema.names)
