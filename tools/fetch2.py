import duckdb,os
c=duckdb.connect()
import duckdb_extensions as d; d.import_extension("httpfs",con=c); c.sql("load httpfs"); c.sql("set s3_region='us-west-2'")
R='s3://overturemaps-us-west-2/release/2026-12-16.0';S=os.environ['SC']
ov="bbox.xmin<-157.795 and bbox.xmax>-157.846 and bbox.ymin<21.296 and bbox.ymax>21.250"
c.sql(f"copy (select * exclude(sources) from read_parquet('{R}/theme=base/type=land/*') where {ov} and subtype='land') to '{S}/island.parquet'")
c.sql(f"copy (select * exclude(sources) from read_parquet('{R}/theme=buildings/type=building_part/*') where {ov}) to '{S}/part.parquet'")
