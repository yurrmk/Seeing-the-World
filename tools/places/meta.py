import pyarrow.fs as fs, pyarrow.parquet as pq, pickle, concurrent.futures as c, os
P=os.environ["HTTPS_PROXY"]
s3=fs.S3FileSystem(anonymous=True,region="us-west-2",proxy_options=P,tls_ca_file_path=os.path.expanduser("~/.ccr/ca-bundle.crt"))
base="overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/"
files=[f.path for f in s3.get_file_info(fs.FileSelector(base))]
def m(f):
    md=pq.ParquetFile(s3.open_input_file(f)).metadata
    out=[]
    for i in range(md.num_row_groups):
        rg=md.row_group(i);b={}
        for j in range(rg.num_columns):
            col=rg.column(j)
            if col.path_in_schema.startswith("bbox."): b[col.path_in_schema[5:]]=(col.statistics.min,col.statistics.max)
        out.append((f,i,rg.num_rows,b))
    return out
r=[]
with c.ThreadPoolExecutor(8) as e:
    for x in e.map(m,files): r+=x
pickle.dump(r,open("meta.pkl","wb"));print(len(files),len(r),r[0])
print(pq.ParquetFile(s3.open_input_file(files[0])).schema_arrow)
