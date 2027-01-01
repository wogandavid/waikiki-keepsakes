import bpy,numpy as np,json,base64,sys,os,shutil,bmesh
from PIL import Image
O='docs/data';TX='docs/tex';b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def load(m):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'mdl/{m}/{m}.gltf');return [o for o in bpy.data.objects if o.type=='MESH']
def arrays(o,tris=None,again=None):
    bpy.context.view_layer.objects.active=o
    n=len(o.data.polygons)
    if again: o.modifiers.clear()
    if tris and n>tris:
        md=o.modifiers.new('d','DECIMATE');md.ratio=tris/n
    dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();me.transform(o.matrix_world);me.calc_loop_triangles()
    nl=len(me.loops);vi=np.zeros(nl,int);me.loops.foreach_get('vertex_index',vi);co=np.zeros(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    no=np.zeros(nl*3,'f4');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.zeros(nl*2,'f4');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    lt=np.zeros(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',lt);mi=np.zeros(len(me.loop_triangles),int);me.loop_triangles.foreach_get('material_index',mi)
    P=co[vi];P=np.stack([P[:,0],P[:,2],-P[:,1]],-1);N=np.stack([no[:,0],no[:,2],-no[:,1]],-1);return P,N,uv,lt.reshape(-1,3),mi
def pack(P,N,uv,T):
    used=np.unique(T);re=np.zeros(len(P),int);re[used]=np.arange(len(used));P,N,uv,T=P[used],N[used],uv[used],re[T]
    lo,hi=P.min(0),P.max(0);s=(hi-lo).max() or 1;q=np.concatenate([np.round((P-lo)/s*65535),np.zeros((len(P),1))],1).astype('u2')
    key=np.concatenate([q[:,:3],np.round(N*12),np.round(uv*2048)],1).astype('i8');_,ix,iv=np.unique(key,axis=0,return_index=True,return_inverse=True);q,N,uv,T=q[ix],N[ix],uv[ix],iv.reshape(-1)[T]
    u=np.round((uv%1.0001)*65535).astype('u2');n=np.concatenate([np.round(np.clip(N,-1,1)*127),np.zeros((len(N),1))],1).astype('i1')
    return {'lo':[round(float(v),5) for v in lo],'s':round(float(s),5),'n':len(q),'p':b64(q),'nn':b64(n),'uv':b64(u),'i':b64(T.astype('u4' if len(q)>65535 else 'u2').reshape(-1)),'big':len(q)>65535,'t':len(T)}
def tex(m,t,name,size=1024):
    for k,s in (('diff','a'),('nor_gl','n')):
        im=Image.open(f'mdl/{m}/textures/{t}_{k}_1k.jpg').convert('RGB').resize((size,size),3)
        if s=='n':
            a=np.asarray(im).copy();a[...,2]=np.asarray(Image.open(f'mdl/{m}/textures/{t}_arm_1k.jpg').convert('RGB').resize((size,size),3))[...,1];im=Image.fromarray(a)
        im.save(f'{TX}/{name}_{s}.jpg',quality=86)
out={}
def grab(m,objs,name,tris,t=None,size=512,origin=True):
    for o in load(m):
        if o.name in objs:
            P,N,uv,T,mi=arrays(o,tris)
            if origin: P=P-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2],'f4')
            out[objs[o.name]]=dict(pack(P,N,uv,T),tex=name)
            if tris>2300 or name in('rocker','chair','table'):
                P,N,uv,T,mi=arrays(o,420 if name!='rocker' else 700,'e')
                if origin: P=P-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),(P[:,2].min()+P[:,2].max())/2],'f4')
                out[objs[o.name]+'_lo']=dict(pack(P,N,uv,T),tex=name)
    if t is not None: tex(m,t or m,name,size)
grab('anthurium_botany_01',{'anthurium_botany_01_a':'anth_a','anthurium_botany_01_b':'anth_b'},'anth',3600,'')
grab('fern_02',{'fern_02_b':'fern_b','fern_02_c':'fern_c'},'fern',2400,'')
grab('calathea_orbifolia_01',{'calathea_orbifolia_01_a':'cala_a','calathea_orbifolia_01_b':'cala_b'},'cala',3000,'')
grab('periwinkle_plant',{'periwinkle_plant_01_LOD0':'peri_a','periwinkle_plant_02_LOD0':'peri_b'},'peri',2600,'')
grab('Rockingchair_01',{'Rockingchair_01':'rocker'},'rocker',4200,'')
grab('outdoor_table_chair_set_01',{'outdoor_table_chair_set_01_chair_01':'chair'},'chair',2200,'outdoor_table_chair_set_01_chair')
grab('outdoor_table_chair_set_01',{'outdoor_table_chair_set_01_table':'table'},'table',1400,'outdoor_table_chair_set_01_table')
# shrub_04 is one object holding four sprigs: split by loose clusters along x
P,N,uv,T,mi=arrays(load('shrub_04')[0],9000);c=P[T].mean(1);xs=np.sort(c[:,0]);gaps=np.diff(xs);cut=np.sort(xs[np.argsort(gaps)[-3:]]);lab=np.searchsorted(cut,c[:,0]);print('sprigs',np.bincount(lab))
for k in range(4):
    t=T[lab==k];
    if len(t)<200: continue
    Q=P[np.unique(t)];o=np.array([(Q[:,0].min()+Q[:,0].max())/2,Q[:,1].min(),(Q[:,2].min()+Q[:,2].max())/2],'f4');out[f'sprig_{k}']=dict(pack(P-o,N,uv,t),tex='sprig')
tex('shrub_04','shrub_04','sprig',512)
# banyan
o=load('island_tree_02')[0];names=[m.name for m in o.data.materials];print(names)
bm=bmesh.new();bm.from_mesh(o.data);li=names.index('island_tree_02_leaves')
co=np.array([f.calc_center_median()[:] for f in bm.faces if f.material_index==li],'f4');co=np.stack([co[:,0],co[:,2],-co[:,1]],-1);rng=np.random.default_rng(1)
cell=np.round(co/.085).astype(int);_,ix=np.unique(cell,axis=0,return_index=True);anc=co[ix];anc=anc[rng.permutation(len(anc))];print('anchors',len(anc))
bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==li],context='FACES');bm.to_mesh(o.data)
print('wood faces',len(o.data.polygons),o.matrix_world)
P,N,uv,T,mi=arrays(o,52000)
for k,nm in enumerate(names):
    if k!=li and (mi==k).sum(): out['ban_'+('trunk' if nm=='island_tree_02' else 'twig')]=dict(pack(P,N,uv,T[mi==k]),tex='ban' if nm=='island_tree_02' else 'twig')
tex('island_tree_02','island_tree_02','ban',1024);tex('island_tree_02','island_tree_02_branches','twig',512);tex('island_tree_02','island_tree_02_leaves','leaf',512)
out['ban_leaves']={'n':len(anc),'p':b64(anc.astype('<f4'))}
json.dump(out,open(O+'/props.json','w'));print({k:(v['n'],v.get('t'),v.get('lo'),v.get('s')) for k,v in out.items()},os.path.getsize(O+'/props.json'))
