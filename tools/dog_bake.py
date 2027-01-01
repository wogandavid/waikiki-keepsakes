"""Models a small curly-coated dog (maltipoo proportions) as smooth-blended primitives, meshes it, and stores skin weights, coat length and coat colour."""
import json,base64,numpy as np
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
A=np.array
def cap(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def ell(p,c,r,rx=0,rz=0):
    q=p-A(c,float);cx,sx,cz,sz=np.cos(rx),np.sin(rx),np.cos(rz),np.sin(rz);q=q@A([[1,0,0],[0,cx,-sx],[0,sx,cx]]);q=q@A([[cz,-sz,0],[sz,cz,0],[0,0,1]]);r=A(r,float)
    k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/r**2,axis=1);return k0*(k0-1)/np.maximum(k1,1e-9)
BONES=['pelvis','chest','neck','head','earL','earR','tail1','tail2','tail3','FLu','FLl','FLp','FRu','FRl','FRp','HLu','HLl','HLp','HRu','HRl','HRp','tongue']
J={'pelvis':(0,.205,-.100),'chest':(0,.205,.010),'neck':(0,.232,.110),'head':(0,.312,.160),'earL':(.050,.372,.176),'earR':(-.050,.372,.176),'tail1':(0,.243,-.150),'tail2':(0,.292,-.186),'tail3':(0,.335,-.178),'tongue':(0,.306,.252)}
for s,x in(('L',1),('R',-1)):
    J['F%su'%s]=(.040*x,.185,.092);J['F%sl'%s]=(.041*x,.115,.072);J['F%sp'%s]=(.041*x,.050,.086);J['H%su'%s]=(.040*x,.190,-.105);J['H%sl'%s]=(.044*x,.125,-.070);J['H%sp'%s]=(.043*x,.068,-.136)
TIP={'F':(.041,.019,.094),'H':(.043,.019,-.122)}
P=[] # (bone, fn, blend)
def add(b,f,k=.022): P.append((BONES.index(b),f,k))
add('chest',lambda p:ell(p,(0,.202,.078),(.058,.066,.072)));add('chest',lambda p:ell(p,(0,.200,.010),(.053,.056,.080)));add('pelvis',lambda p:ell(p,(0,.202,-.055),(.052,.054,.075)));add('pelvis',lambda p:ell(p,(0,.205,-.108),(.055,.060,.058)))
add('neck',lambda p:cap(p,(0,.232,.110),(0,.305,.156),.045,.040))
add('head',lambda p:ell(p,(0,.348,.178),(.063,.057,.060)));add('head',lambda p:ell(p,(0,.386,.180),(.044,.030,.044)));add('head',lambda p:ell(p,(0,.324,.226),(.034,.026,.034)),.018);add('head',lambda p:cap(p,(0,.323,.236),(0,.321,.262),.025,.020),.012);add('head',lambda p:ell(p,(0,.302,.226),(.030,.018,.032)),.014)
for s,x in(('L',1),('R',-1)):
    add('ear'+s,lambda p,x=x:ell(p,(.070*x,.330,.176),(.015,.052,.033),0,-.20*x),.010)
    j=lambda n,x=x:A(J[n]) 
    add('F%su'%s,lambda p,s=s:cap(p,J['F%su'%s],J['F%sl'%s],.028,.021));add('F%sl'%s,lambda p,s=s:cap(p,J['F%sl'%s],J['F%sp'%s],.020,.017),.010);add('F%sp'%s,lambda p,s=s,x=x:cap(p,J['F%sp'%s],(.041*x,.024,.090),.017,.018),.010);add('F%sp'%s,lambda p,x=x:ell(p,(.041*x,.017,.100),(.020,.016,.025)),.010)
    add('H%su'%s,lambda p,s=s:cap(p,J['H%su'%s],J['H%sl'%s],.040,.026));add('H%sl'%s,lambda p,s=s:cap(p,J['H%sl'%s],J['H%sp'%s],.023,.016),.012);add('H%sp'%s,lambda p,s=s,x=x:cap(p,J['H%sp'%s],(.043*x,.022,-.126),.016,.017),.010);add('H%sp'%s,lambda p,x=x:ell(p,(.043*x,.017,-.114),(.020,.016,.025)),.010)
add('tail1',lambda p:cap(p,(0,.243,-.145),J['tail2'],.017,.014),.012);add('tail2',lambda p:cap(p,J['tail2'],J['tail3'],.014,.013),.010);add('tail3',lambda p:cap(p,J['tail3'],(0,.352,-.140),.013,.010),.010)
def field(p):
    d=None
    for _,f,k in P:
        e=f(p)
        if d is None: d=e
        else: h=np.clip(k-np.abs(d-e),0,None)/k;d=np.minimum(d,e)-h*h*k*.25
    return d
h=.0035;lo=A([-.12,-.01,-.25]);n=(A([.24,.45,.56])/h).astype(int);g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
v,f,_,_=marching_cubes(np.concatenate([field(c) for c in np.array_split(g,12)]).reshape(n),0,spacing=(h,)*3);v=v+lo;f=f[:,::-1]
import bpy
me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],f.tolist());me.update();o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=5200/len(f);m.use_collapse_triangulate=True
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=A([x.co[:] for x in e.vertices]);f=A([x.vertices[:] for x in e.loop_triangles])
eps=.002;N=np.stack([field(v+eps*a)-field(v-eps*a) for a in np.eye(3)],1);N/=np.linalg.norm(N,axis=1,keepdims=True)
c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
if (c*N[f[:,0]]).sum()<0: f=f[:,::-1]
D=np.stack([fn(v) for _,fn,_ in P],1);W=np.zeros((len(v),len(BONES)));w=np.exp(-(D-D.min(1,keepdims=True))/.011)
for i,(b,_,_) in enumerate(P): W[:,b]=np.maximum(W[:,b],w[:,i])
for s in('L','R'): # a leg only shares skin with its own neighbours
    for k in('F','H'):
        for o_ in('L','R'):
            if o_!=s: 
                for q in 'ulp': W[(v[:,0]>0)==(o_=='R'),BONES.index(k+('L' if o_=='R' else 'R')+q)]*=1
W/=W.sum(1,keepdims=True);o4=np.argsort(-W,1)[:,:4];q=np.take_along_axis(W,o4,1);q/=q.sum(1,keepdims=True);qi=np.round(q*255).astype(int);qi[:,0]+=255-qi.sum(1)
x,y,z=v.T;ss=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1));bw=lambda *b:sum(W[:,BONES.index(i)] for i in b)
head,ear,tail=bw('head'),bw('earL','earR'),bw('tail1','tail2','tail3');leg=bw(*[a+b+c for a in 'FH' for b in 'LR' for c in 'lp']);paw=bw(*[a+b+'p' for a in 'FH' for b in 'LR'])
EY=A([.0265,.352,.232]);NO=A([0,.332,.281])
L=.026+0*x;L=L*(1-.14*leg);L*=1-.35*bw('neck')*0;L=np.where(ear>.4,.028,L);L+=(.036-L)*np.clip(tail*1.3,0,1);L+=(.029-L)*head*ss(.36,.39,y);muz=head*ss(.232,.250,z);L+=(.0085-L)*muz*ss(.318,.332,y);L+=(.023-L)*muz*(1-ss(.306,.322,y))
de=np.linalg.norm(A([np.abs(x),y,z]).T-EY,axis=1);L*=.10+.90*ss(.011,.030,de);dn=np.linalg.norm(v-NO,axis=1);L*=.10+.90*ss(.008,.024,dn);L*=1-.55*paw*(1-ss(.012,.035,y));nk=bw('neck')
apr,crm,dk=A([.60,.36,.185]),A([.72,.56,.40]),A([.47,.245,.105]);t=np.clip(.10+.75*muz+.55*(1-ss(.13,.20,y))*(1-leg*.4)+.6*paw+.35*ss(.06,.13,z)*(1-ss(.20,.26,y)),0,1)[:,None];C=apr*(1-t)+crm*t;C=C+(dk-C)*np.clip(ear*.85,0,1)[:,None];C=C+(crm*1.02-C)*(tail*.45)[:,None]
b64=lambda a:base64.b64encode(a.tobytes()).decode();s=.6
r=dict(bones=BONES,J={k:[float(round(a,5)) for a in J[k]] for k in BONES},tip={'F':TIP['F'],'H':TIP['H']},eye=EY.tolist(),nose=NO.tolist(),n=len(v),lo=[-.15,-.05,-.3],s=s,
 p=b64(np.round((v-A([-.15,-.05,-.3]))/s*65535).astype('<u2')),nn=b64(np.round(N*127).astype('i1')),b=b64(o4.astype('u1')),w=b64(qi.astype('u1')),l=b64(np.round(np.clip(L/.04,0,1)*255).astype('u1')),c=b64(np.round(np.sqrt(C)*255).astype('u1')),i=b64(f.astype('<u2')))
json.dump(r,open('docs/data/dog.json','w'),separators=(',',':'));print(len(v),len(f),v.min(0),v.max(0),L.min(),L.max())
