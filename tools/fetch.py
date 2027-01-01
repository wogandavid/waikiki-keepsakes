import duckdb,sys,time
c=duckdb.connect()
try:
    import duckdb_extensions as d; d.import_extension("httpfs",con=c)
except Exception as e: print('ext',e)
try: c.sql("load httpfs")
except Exception as e:
    print(e); c.sql("install httpfs; load httpfs")
c.sql("set s3_region='us-west-2'")
import os
p=os.environ.get('HTTPS_PROXY','')
print('proxy',bool(p))
R='s3://overturemaps-us-west-2/release/2026-12-16.0'
bb="bbox.xmin between -157.846 and -157.795 and bbox.ymin between 21.250 and 21.296"
S=os.environ['SC']
for th,ty in [('base','water'),('base','land'),('base','land_use'),('base','infrastructure'),('buildings','building')]:
    t=time.time()
    c.sql(f"copy (select * exclude(sources) from read_parquet('{R}/theme={th}/type={ty}/*') where {bb}) to '{S}/{ty}.parquet'")
    print(ty,c.sql(f"select count(*) from '{S}/{ty}.parquet'").fetchall(),round(time.time()-t),flush=True)
