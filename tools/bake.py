"""Bakes real-world Waikiki data (Overture/OSM footprints + coastline, AWS terrain tiles) into the local frame.
Local frame: origin on the Royal Hawaiian shoreline, +x along shore toward Diamond Head (bearing BX), +z seaward."""
import os,math,json,numpy as np,shapely,pyarrow.parquet as pq
from shapely.ops import unary_union,transform
from shapely.geometry import box,Polygon,Point
from scipy import ndimage as nd
from PIL import Image
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
S=os.environ['SC'];OUT='docs/data'
LON0,LAT0,BX=-157.8272,21.27628,110.0
MX,MY=111320*math.cos(math.radians(LAT0)),110700
a=math.radians(BX);ex=(math.sin(a),math.cos(a));ez=(math.sin(a+math.pi/2),math.cos(a+math.pi/2))
def loc(lon,lat,*_):
    e=(np.asarray(lon)-LON0)*MX;n=(np.asarray(lat)-LAT0)*MY
    return e*ex[0]+n*ex[1],e*ez[0]+n*ez[1]
def inv(x,z):
    e=x*ex[0]+z*ez[0];n=x*ex[1]+z*ez[1];return LON0+e/MX,LAT0+n/MY
import base64
def b64(name,arr): json.dump({'data':base64.b64encode(arr.tobytes()).decode()},open(f'{OUT}/{name}.json','w'))
def T(f):
    R=pq.read_table(f'{S}/{f}.parquet').to_pylist()
    for r in R:
        r['g']=transform(loc,shapely.from_wkb(r['geometry'])).buffer(0) if 'olygon' in shapely.from_wkb(r['geometry']).geom_type else transform(loc,shapely.from_wkb(r['geometry']))
    return R
isl=[r for r in T('island') if r['class']=='island'][0]['g']
land=T('land');sand=unary_union([r['g'] for r in land if r['class'] in('beach','sand') and 'olygon' in r['g'].geom_type])
# --- signed distance fields
N,RES,X0,Z0=512,2.0,-512,-300
ss=2;PAD=100  # metres of margin so filters never see the crop edge
xs=X0-PAD+(np.arange(N*ss+2*PAD)+.5)*RES/ss;zs=Z0-PAD+(np.arange(N*ss+2*PAD)+.5)*RES/ss
import shapely.vectorized as sv
XX,ZZ=np.meshgrid(xs,zs)
win=box(X0-400,Z0-400,X0+1500,Z0+1500)
L=unary_union([isl.intersection(win),sand.intersection(win)])
def sdf(m):
    return (nd.distance_transform_edt(~m)-nd.distance_transform_edt(m))*RES/ss
ml=shapely.contains_xy(L,XX,ZZ);ms=shapely.contains_xy(sand.intersection(win),XX,ZZ)
# drop groin/thin spits, then smooth so the walkable shoreline reads as one beach
k=nd.binary_opening(ml,iterations=5,border_value=0)|(nd.distance_transform_edt(ml)>8);k=~nd.binary_opening(~k,iterations=10)|k
d=nd.gaussian_filter(sdf(k),9)
inl=nd.gaussian_filter(sdf(ms|(~k)),2)   # >0 = landward of the sand
crop=lambda F:F[PAD:-PAD,PAD:-PAD]
ds=crop(d).reshape(N,ss,N,ss).mean((1,3));il=crop(inl).reshape(N,ss,N,ss).mean((1,3))
b64('site',np.stack([ds,il],-1).astype('<f2'))
# --- buildings
def H(r,df=None):
    h=r['height'];f=r['num_floors']
    if f and (h is None or h<f*2.7): h=f*3.15+1.5
    return h or df
B=T('building');P=T('part');out=[]
from shapely.strtree import STRtree
pt=STRtree([p['g'] for p in P]);rng=np.random.default_rng(4)
def add(g,h0,h1,st,tol=.4):
    for q in getattr(g,'geoms',[g]):
        q=q.simplify(tol)
        if q.geom_type!='Polygon' or q.area<25: continue
        q=shapely.geometry.polygon.orient(q,1)
        out.append([round(h0,1),round(h1,1),st]+[round(v,1) for xy in list(q.exterior.coords)[:-1] for v in xy])
for r in B:
    g=r['g'];c=g.centroid;D=math.hypot(c.x,c.y)
    n=(r['names'] or{}).get('primary') or ''
    if g.geom_type.endswith('Polygon')==False: continue
    h=H(r);far=D>1300
    if D>2600 or(D>700 and (h or 5)<18 and not(c.x>500 and D<2200 and (h or 5)>9)): continue
    st=0
    if 'Royal Hawaiian Hotel' in n: st=1
    elif n.startswith('Moana'): st=2
    parts=[P[i] for i in pt.query(g) if P[i]['g'].intersection(g).area>.6*P[i]['g'].area] if r['has_parts'] else []
    tol=.5 if D<700 else 1.5
    if parts:
        tall=[p for p in parts if H(p)]
        mh=min([H(p) for p in tall] or [12]); base=min(h or 12,mh,14 if st!=2 else 20)
        add(g,0,base,st if st else 3,tol)
        for p in tall:
            if H(p)>base+1: add(p['g'],(p['min_height'] if (p['min_height'] or 0)>base+16 else 0) or 0,H(p),st,tol)
        if not tall and h and h>base: add(g,0,h,st,tol)
    else:
        if h is None: h=float(rng.uniform(6,11)) if g.area<900 else float(rng.uniform(8,16))
        add(g,0,h,st if st else(3 if h<13 else 0),tol)
json.dump(out,open(OUT+'/city.json','w'),separators=(',',':'))
print('buildings',len(out),os.path.getsize(OUT+'/city.json'))
# --- DEM
def mosaic(dr,z,xr,yr):
    M=np.zeros(((len(yr))*256,len(xr)*256))
    for i,x in enumerate(xr):
        for j,y in enumerate(yr):
            A=np.asarray(Image.open(f'{S}/{dr}/t_{x}_{y}.png').convert('RGB')).astype(float)
            M[j*256:j*256+256,i*256:i*256+256]=A[...,0]*256+A[...,1]+A[...,2]/256-32768
    def samp(lon,lat):
        n=2**z;px=((lon+180)/360*n-xr[0])*256-.5;py=((1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-yr[0])*256-.5
        return nd.map_coordinates(M,[py,px],order=1,mode='nearest')
    return samp
s14=mosaic('dem',14,range(1008,1011),range(7199,7203))
gx=np.arange(-2400,4000,20);gz=np.arange(-2000,2600,20)
GX,GZ=np.meshgrid(gx,gz);E14=s14(*inv(GX,GZ))
isw=shapely.contains_xy(isl,GX,GZ);E14=np.where(isw,np.maximum(E14,.6),np.minimum(E14,-3));print('dem',E14.shape,E14.max())
b64('dem',(E14*10).round().astype('<i2'))
s11=mosaic('far',11,range(123,127),range(897,902))
br=np.arange(246,428,.35);rr=np.geomspace(5000,46000,64);BR,RR=np.meshgrid(np.radians(br),rr)
FE=s11(LON0+np.sin(BR)*RR/MX,LAT0+np.cos(BR)*RR/MY);print('far',FE.shape,FE.max())
b64('far',(np.clip(FE,-100,3000)*10).round().astype('<i2'))
# --- palms: mapped trees near the beach + rows on hotel lawns behind the sand
near=unary_union([r['g'].buffer(3) for r in B if r['g'].geom_type.endswith('gon') and r['g'].centroid.distance(Point(0,0))<800]);shapely.prepare(near)
def at(F,x,z): return nd.map_coordinates(F,[[(z-Z0)/RES-.5],[(x-X0)/RES-.5]],order=1,mode='nearest')[0]
pal=[]
def ok(x,z,m): return all((x-p[0])**2+(z-p[1])**2>m*m for p in pal)
for r in land:
    if r['class']=='tree':
        x,z=r['g'].x,r['g'].y
        if abs(x)<480 and at(ds,x,z)<-6 and at(ds,x,z)>-120 and ok(x,z,2.5): pal.append((x,z))
nm=len(pal);t=0
while len(pal)<230 and t<60000:
    t+=1;x,z=rng.uniform(-470,480),rng.uniform(-120,120);D_,I_=at(ds,x,z),at(il,x,z)
    lim=3 if I_<14 else 26
    if -110<D_<-16 and -2<I_<lim and not near.contains(Point(x,z)) and ok(x,z,5.5 if rng.random()<.75 else 2.6): pal.append((x,z))
json.dump([[round(float(v),1) for v in p] for p in pal],open(OUT+'/palms.json','w'));print('palms',nm,len(pal))
# shoreline check
col=[np.interp(0,ds[50:,i],Z0+(np.arange(50,N)+.5)*RES) for i in range(0,N,16)];print('shore z',[round(c) for c in col])
wid=[(lambda i:np.sum((ds[:,i]<0)&(il[:,i]<0))*RES)(i) for i in range(0,N,16)];print('sand width',wid)
fig,ax=plt.subplots(figsize=(14,11));ax.imshow(ds,extent=(X0,X0+N*RES,Z0+N*RES,Z0),cmap='RdBu',vmin=-150,vmax=150)
ax.contour(X0+(np.arange(N)+.5)*RES,Z0+(np.arange(N)+.5)*RES,ds,[0,100,250],colors='k');ax.contour(X0+(np.arange(N)+.5)*RES,Z0+(np.arange(N)+.5)*RES,il,[0],colors='orange')
for b in out:
    q=np.array(b[3:]).reshape(-1,2);ax.fill(q[:,0],q[:,1],fc=plt.cm.magma(min(b[1]/110,1)) if b[2]!=1 else 'pink',ec='k',lw=.3)
ax.plot(*zip(*pal),'g.',ms=4);ax.set_xlim(-512,512);ax.set_ylim(400,-300);plt.tight_layout();plt.savefig(S+'/local.png',dpi=72)
