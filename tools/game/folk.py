"""Stylised beach folk: smooth-blended shapes -> meshes with bone weights. One rig, several bodies and outfits."""
import json,base64,sys,numpy as np
from skimage.measure import marching_cubes
from multiprocessing import Pool
A=lambda *a:np.array(a,float)
def cap(p,a,b,ra,rb):
    d=b-a;t=np.clip(((p-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def rot(rx=0,ry=0,rz=0):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]);return Y@X@Z
def ell(p,c,r,M=None):
    q=p-c;q=q@M if M is not None else q;r=np.array(r,float);k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/(r*r),axis=1);return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
def rbox(p,c,h,r,M=None):
    q=p-c;q=q@M if M is not None else q;q=np.abs(q)-(np.array(h,float)-r);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def su(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def sm(a,b,k):return -su(-a,-b,k)
def curve(p,P,R):
    d=None
    for i in range(len(P)-1):
        e=cap(p,A(*P[i]),A(*P[i+1]),R[i],R[i+1]);d=e if d is None else su(d,e,.006)
    return d
def spl(P,n=8):
    P=np.array(P,float);Q=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for t in np.linspace(0,1,n,endpoint=False):Q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return Q+[P[-1]]
BONES='hips spine chest neck head armL foreL handL armR foreR handR thL shL ftL thR shR ftR tail'.split()
PAR=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15,4]
def rig(sw=.140,hw=.082,arm=.235):
    u=A(.64,-.768,0);J={}
    J['hips']=A(0,.88,0);J['spine']=A(0,.97,0);J['chest']=A(0,1.12,-.008);J['neck']=A(0,1.305,-.018);J['head']=A(0,1.375,-.006)
    for s,n in((1,'L'),(-1,'R')):
        m=A(s,1,1);J['arm'+n]=A(sw,1.262,-.012)*m;J['fore'+n]=J['arm'+n]+u*m*arm;J['hand'+n]=J['fore'+n]+(u*m*.215+A(0,0,.012))
        J['th'+n]=A(hw,.85,0)*m;J['sh'+n]=A(hw+.006,.462,.012)*m;J['ft'+n]=A(hw+.008,.082,-.018)*m
    J['tail']=A(0,1.50,-.095);return J
class Body:
    def __init__(s,**k):
        s.k=dict(sw=.140,hw=.082,arm=.235,sh=1.,wa=1.,hp=1.,limb=1.,bust=1.,jaw=1.,neck=1.);s.k.update(k);s.J=rig(s.k['sw'],s.k['hw'],s.k['arm'])
    def head(s,p):
        j=s.k['jaw'];d=ell(p,A(0,1.505,-.004),(.099,.118,.112));d=su(d,ell(p,A(0,1.434,.030),(.069*j,.060,.064)),.05)
        q=p.copy();q[:,0]=np.abs(q[:,0]);d=su(d,ell(q,A(.043,1.452,.056),(.040,.036,.038)),.03);d=su(d,ell(p,A(0,1.396,.066),(.026*j,.018,.020)),.028)
        d=su(d,ell(p,A(0,1.466,.108),(.0105,.012,.0125)),.014);d=sm(d,-ell(q,A(.041,1.489,.125),(.026,.017,.018)),.022)
        return su(d,ell(q,A(.101,1.473,-.004),(.011,.030,.019),rot(0,.35,0)),.010)
    def torso(s,p):
        k=s.k;d=ell(p,A(0,1.175,-.008),(.128*k['sh'],.142,.086));d=su(d,ell(p,A(0,1.035,0),(.108*k['wa'],.13,.077*k['wa']**.7)),.07);d=su(d,ell(p,A(0,.905,-.006),(.140*k['hp'],.105,.099*k['hp']**.6)),.07)
        q=p.copy();q[:,0]=np.abs(q[:,0]);d=su(d,ell(q,A(k['sw']*.93,1.252,-.012),(.052,.046,.050)),.05)
        if k['bust']:d=su(d,ell(q,A(.050,1.160,.052),(.054,.056,.042)),.045)
        else:d=su(d,ell(q,A(.055,1.185,.045),(.062,.045,.04)),.05)
        return su(d,cap(p,A(0,1.27,-.022),A(0,1.40,-.004),.046*k['neck'],.043*k['neck']),.035)
    def arms(s,p,a=1.,to=9):
        q=p.copy();sg=q[:,0]>=0;q[:,0]=np.abs(q[:,0]);J=s.J;l=s.k['limb'];S,E,W=J['armL'],J['foreL'],J['handL'];d=cap(q,S,E,.041*l,.034*l)
        if to>1:d=su(d,cap(q,E,W,.034*l,.0235*l),.02);d=su(d,ell(q,E+(W-E)*.28,(.034*l,.06,.033*l),rot(0,0,.69)),.02)
        return d
    def hands(s,p):
        q=p.copy();q[:,0]=np.abs(q[:,0]);W=s.J['handL'];u=A(.64,-.768,.02);u/=np.linalg.norm(u);v=A(0,0,1.);n=np.cross(u,v);h=lambda a,b,c:W+u*a+v*b+n*c
        d=cap(q,h(-.02,0,0),h(.03,0,0),.022,.025);d=su(d,ell(q,h(.045,0,0),(.017,.040,.034),np.stack([n,u,v],1)),.02)
        for b,L in((.024,.052),(.009,.062),(-.006,.058),(-.020,.045)):d=su(d,curve(q,[h(.066,b,0),h(.066+L*.55,b*1.12,-.004),h(.066+L,b*1.15,-.016)],[.0105,.0095,.0080]),.007)
        return su(d,curve(q,[h(.025,.022,-.004),h(.052,.046,-.010),h(.080,.056,-.018)],[.0125,.0105,.0085]),.012)
    def legs(s,p):
        q=p.copy();q[:,0]=np.abs(q[:,0]);J=s.J;l=s.k['limb'];T,K,F=J['thL'],J['shL'],J['ftL'];d=cap(q,T+A(.004,0,0),K,.080*l,.052*l);d=su(d,cap(q,K,F,.047*l,.031*l),.03);return su(d,ell(q,K+(F-K)*.27+A(.003,0,-.014),(.043*l,.10,.046*l)),.03)
    def feet(s,p):
        q=p.copy();q[:,0]=np.abs(q[:,0]);F=s.J['ftL'];d=cap(q,F+A(0,.03,0),F+A(0,-.02,.0),.031,.034);d=su(d,ell(q,F+A(0,-.045,-.012),(.030,.034,.036)),.03);d=su(d,ell(q,F+A(.004,-.052,.055),(.036,.026,.082),rot(.10,.05,0)),.04);d=su(d,ell(q,F+A(.004,-.064,.108),(.039,.0165,.034)),.025)
        return sm(d,-(p[:,1]-.002),.008)
    def skin(s,p):
        d=su(s.head(p),s.torso(p),.03);d=su(d,s.arms(p),.035);d=su(d,s.hands(p),.012);return su(su(d,s.legs(p),.035),s.feet(p),.015)
def halfsp(p,n,c):n=np.array(n,float);n/=np.linalg.norm(n);return p@n-c
def tee(b,p,hem=.915,sl=.50,o=.013,flare=.012,v=1,deep=1.205,loose=1.):
    J=b.J;d=b.torso(p)-o-flare*np.clip((1.10-p[:,1])/.2,0,1)*loose;q=p.copy();q[:,0]=np.abs(q[:,0]);S,E=J['armL'],J['foreL'];u=(E-S)/np.linalg.norm(E-S)
    t=(q-S)@u/np.linalg.norm(E-S);a=cap(q,S-u*.01,S+u*.30,.041*b.k['limb']+o+.004,.041*b.k['limb']+o+.030*(.3+loose*.7));a=np.maximum(a,(t-sl)*np.linalg.norm(E-S));d=su(d,a,.03)
    d=np.maximum(d,hem-p[:,1]);nk=ell(p,A(0,1.345,-.012),(.066,.078,.062));d=np.maximum(d,-nk)
    if v:
        w=np.maximum(np.abs(p[:,0])*1.0-(p[:,1]-deep)*.62,1.27*0-p[:,2]+.02)/1.2;d=np.maximum(d,-w)
    return np.maximum(d,p[:,1]-1.335)
def shorts(b,p,to=.64,o=.012,top=.985,flare=.02):
    d=su(b.torso(p),b.legs(p),.035)-o-flare*np.clip((.86-p[:,1])/.22,0,1);d=np.maximum(d,to-p[:,1]);return np.maximum(d,p[:,1]-top)
def tank(b,p,hem=.80,o=.007):
    d=su(b.torso(p),b.legs(p),.035)-o;q=np.abs(p[:,0]);leg=(p[:,1]-(.80+np.maximum(q-.035,0)*1.05))*-.75;d=np.maximum(d,leg);d=np.maximum(d,p[:,1]-1.315);nk=ell(p,A(0,1.32,.03),(.074,.108,.12));d=np.maximum(d,-nk);bk=ell(p,A(0,1.31,-.09),(.075,.13,.07));d=np.maximum(d,-bk)
    q2=p.copy();q2[:,0]=q;arm=ell(q2,A(b.k['sw']+.040,1.235,-.01),(.062,.095,.12));return np.maximum(d,-arm)
def dress(b,p,hem=.50,o=.012):
    y=p[:,1];r=np.hypot(p[:,0]*.92,p[:,2]*1.12);R=.128+.20*np.clip((.99-y)/.5,0,1)**.95;a=np.arctan2(p[:,2],p[:,0]);R=R+.010*np.cos(a*9)*np.clip((.95-y)/.3,0,1);s=(r-R)*.85
    d=su(b.torso(p)-o,np.maximum(s,y-1.0),.03);d=np.maximum(d,hem-y);d=np.maximum(d,y-1.33);nk=ell(p,A(0,1.33,.02),(.082,.105,.11));d=np.maximum(d,-nk);q2=p.copy();q2[:,0]=np.abs(p[:,0]);return np.maximum(d,-ell(q2,A(b.k['sw']+.045,1.24,-.01),(.062,.09,.12)))
def shoes(b,p):
    q=p.copy();q[:,0]=np.abs(q[:,0]);F=b.J['ftL'];up=cap(q,F+A(0,.005,-.004),F+A(0,-.03,-.004),.040,.043);up=su(up,ell(q,F+A(.003,-.046,.052),(.043,.036,.094),rot(.16,.04,0)),.05);up=su(up,ell(q,F+A(.004,-.056,.098),(.044,.028,.048)),.03);up=np.maximum(up,q[:,1]-(F[1]+.018));return np.maximum(up,.022-q[:,1])
def soles(b,p):
    q=p.copy();q[:,0]=np.abs(q[:,0]);F=b.J['ftL'];z=q[:,2]-F[2];w=.040+.006*np.sin(np.clip((z+.05)/.2,0,1)*3.14)+.004*np.clip(z/.1,0,1);c=F[0]+.004*np.clip(z/.1,0,1);d=np.sqrt(((q[:,0]-c)/w)**2+((z-.048)/.112)**2+1e-9);d=(d-1)*w*.9;return np.maximum(np.maximum(d,q[:,1]-.030),-q[:,1])
# ---- hair
def skull(p,o):return su(ell(p,A(0,1.512,-.010),(.101+o,.116+o,.116+o)),ell(p,A(0,1.475,-.055),(.078+o,.070+o,.062+o)),.05)
def facecut(p,y=1.560,w=.083):return su(ell(p,A(0,1.452,.135),(w,.112*(y-1.452)/.108,.108)),ell(p,A(0,1.40,.09),(.105,.075,.12)),.02)
def hair_up(p):
    d=skull(p,.013);d=np.maximum(d,-facecut(p,1.571,.080));q=p.copy();q[:,0]=np.abs(q[:,0]);d=np.maximum(d,-ell(q,A(.108,1.455,.012),(.028,.045,.030)));d=np.maximum(d,1.405+(p[:,2]+.12)*.35-p[:,1])
    a=np.arctan2(p[:,0],p[:,2]+.02);g=np.sin((p[:,0]*42+p[:,1]*8)*1.)*.0016+np.sin(p[:,0]*95+p[:,2]*20)*.0009;d=d+g   # comb lines running back
    return d
def bun(p):
    c=A(0,1.485,-.150);q=p-c;r=np.linalg.norm(q,axis=1);a=np.arctan2(q[:,1],q[:,0]);d=ell(p,c,(.050,.047,.042))+np.sin(a*3+r*95)*.0032;return su(d,cap(p,A(0,1.485,-.10),A(0,1.487,-.13),.032,.030),.02)
def strands(p):
    d=curve(p,spl([(.042,1.604,.080),(.083,1.560,.082),(.100,1.490,.066),(.097,1.418,.058),(.086,1.362,.052)]),np.interp(np.linspace(0,1,33),[0,.3,1],[.009,.0100,.0022]))
    d=np.minimum(d,curve(p,spl([(-.030,1.606,.083),(-.079,1.562,.084),(-.099,1.495,.068),(-.098,1.440,.060)]),np.interp(np.linspace(0,1,25),[0,.3,1],[.009,.0095,.0022])))
    d=np.minimum(d,curve(p,spl([(.072,1.575,.076),(.101,1.52,.050),(.105,1.45,.036),(.101,1.395,.030)]),np.interp(np.linspace(0,1,25),[0,.3,1],[.006,.0085,.002])))
    return np.minimum(d,curve(p,spl([(-.070,1.575,.076),(-.101,1.525,.050),(-.106,1.47,.036),(-.102,1.425,.032)]),np.interp(np.linspace(0,1,25),[0,.3,1],[.006,.0075,.002])))
def hair_long(p,to=1.18):
    d=skull(p,.016);d=np.maximum(d,-facecut(p,1.566,.082));y=p[:,1];w=np.clip((1.50-y)/.3,0,1);s=np.maximum(ell(p,A(0,1.36,-.062-.02*0),(.112,.21,.060)),to-y);d=su(d,s,.05);q=p.copy();q[:,0]=np.abs(q[:,0]);d=su(d,curve(q,spl([(.060,1.60,.055),(.103,1.53,.040),(.112,1.42,.028),(.108,1.31,.030),(.098,1.22,.036)]),np.interp(np.linspace(0,1,33),[0,.4,1],[.016,.022,.008])),.02)
    return d+np.sin(np.arctan2(p[:,0],p[:,2]+.06)*22)*.0016
def hair_bob(p):
    d=skull(p,.020);d=np.maximum(d,-facecut(p,1.548,.084));s=ell(p,A(0,1.43,-.030),(.118,.082,.092));d=su(d,s,.04);d=np.maximum(d,-facecut(p,1.548,.090));d=np.maximum(d,1.372-p[:,1]);return d+np.sin(np.arctan2(p[:,0],p[:,2]+.05)*20)*.0014
def hair_short(p):
    d=skull(p,.012);d=su(d,ell(p,A(.015,1.600,.045),(.080,.035,.060)),.03);d=np.maximum(d,-facecut(p,1.572,.080));q=p.copy();q[:,0]=np.abs(q[:,0]);d=np.maximum(d,-ell(q,A(.112,1.450,.020),(.030,.050,.055)));d=np.maximum(d,1.418+(p[:,2]+.12)*.15-p[:,1]);return d+np.sin(p[:,0]*70+p[:,2]*50)*np.sin(p[:,2]*60)*.0025
def pony(p):
    d=hair_up(p);return su(d,curve(p,spl([(0,1.56,-.115),(0,1.575,-.165),(.004,1.50,-.205),(.006,1.40,-.195),(.0,1.32,-.175)]),np.interp(np.linspace(0,1,33),[0,.12,.45,1],[.024,.024,.036,.006])),.012)
def sunhat(p):
    r=np.hypot(p[:,0],p[:,2]+.012);y=p[:,1]-p[:,2]*-.06;br=np.abs(y-(1.555-.9*np.clip(r-.12,0,1)**1.6))-.005;br=np.maximum(br,r-.235);c=np.maximum(ell(p,A(0,1.555,-.012),(.122,.120,.130)),1.548-y);return np.minimum(br,c)
def capp(p):
    c=np.maximum(ell(p,A(0,1.535,-.008),(.117,.112,.128)),1.555+p[:,2]*.10-p[:,1]);q=p-A(0,1.566,.11);b=np.maximum(np.maximum(np.abs(q[:,1]+q[:,2]*.28+q[:,0]**2*3.2)-.005,np.hypot(q[:,0]*1.0,q[:,2])-.088),-q[:,2]-.03);return np.minimum(c,b)
# ---- mesh + weights
def grad(f,p,e=.0012):
    g=np.stack([f(p+A(*(np.eye(3)[i]*e)))-f(p-A(*(np.eye(3)[i]*e))) for i in range(3)],1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
def mesh(f,lo,hi,h,m=4):
    lo,hi=np.array(lo,float)+A(.00071,.00093,.00057),np.array(hi,float);c=np.ceil((hi-lo)/(h*m)).astype(int);ax=[lo[i]+(np.arange(c[i])+.5)*h*m-h*.5 for i in range(3)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    C=f(G).reshape(c).astype(np.float32);V=C.repeat(m,0).repeat(m,1).repeat(m,2);hot=np.argwhere(np.abs(C)<h*m*1.5);o=np.stack(np.meshgrid(*[np.arange(m)]*3,indexing='ij'),-1).reshape(-1,3);I=(hot[:,None]*m+o[None]).reshape(-1,3)
    d=np.concatenate([f(lo+q*h) for q in np.array_split(I,max(1,len(I)//400000))]);V[I[:,0],I[:,1],I[:,2]]=d
    v,t,_,_=marching_cubes(V,0,spacing=(h,h,h));return v+lo,t[:,::-1]
def decimate(v,t,n):
    import bpy
    if len(t)<=n:return v,t
    bpy.ops.wm.read_factory_settings(use_empty=True);m=bpy.data.meshes.new('m');m.from_pydata(v.tolist(),[],t.tolist());o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;d=o.modifiers.new('d','DECIMATE');d.ratio=n/len(t);d.use_collapse_triangulate=True;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    V=np.zeros(len(e.vertices)*3,np.float32);e.vertices.foreach_get('co',V);T=np.zeros(len(e.loop_triangles)*3 or 1,np.int32);e.calc_loop_triangles();T=np.zeros(len(e.loop_triangles)*3,np.int32);e.loop_triangles.foreach_get('vertices',T);return V.reshape(-1,3),T.reshape(-1,3)
def orient(v,t,N):
    n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);s=(n*N[t].mean(1)).sum(1);t=t.copy();b=s<0;t[b]=t[b][:,::-1];return t
def segs(J):
    H=A(0,1.62,0);S={}
    S['hips']=(A(-.05,.90,0),A(.05,.90,0),.10);S['spine']=(A(0,.985,0),A(0,1.08,0),.085);S['chest']=(A(-.06,1.19,0),A(.06,1.19,0),.10);S['neck']=(A(0,1.31,-.018),A(0,1.36,-.01),.043);S['head']=(A(0,1.43,0),A(0,1.56,0),.09)
    for n in 'LR':
        a,f,h=J['arm'+n],J['fore'+n],J['hand'+n];u=(h-f)/np.linalg.norm(h-f);S['arm'+n]=(a+(f-a)*.1,f,.036);S['fore'+n]=(f,h,.028);S['hand'+n]=(h+u*.012,h+u*.12,.02);t,k,g=J['th'+n],J['sh'+n],J['ft'+n];S['th'+n]=(t+(k-t)*.14,k,.06);S['sh'+n]=(k,g,.038);S['ft'+n]=(g+A(0,-.03,0),g+A(0,-.055,.10),.03)
    return S
def weights(v,J,mode='body'):
    n=len(v)
    if mode in('head','tail'):b=np.zeros((n,4),int);w=np.zeros((n,4));b[:,0]=4 if mode=='head' else 17;w[:,0]=1;return b,w
    S=segs(J);D=np.full((n,len(BONES)),9.)
    for i,k in enumerate(BONES):
        if k in S:a,c,r=S[k];D[:,i]=cap(v,a,c,r,r)
    for i,k in enumerate(BONES): # limbs never pull on the other side
        if k[-1]=='L' and k[:2] in('ar','fo','ha','th','sh','ft'):D[v[:,0]<-.004,i]=9
        if k[-1]=='R' and k[:2] in('ar','fo','ha','th','sh','ft'):D[v[:,0]>.004,i]=9
    if mode=='torso':
        for i,k in enumerate(BONES):
            if k[:2] in('sh','ft','ha'):D[:,i]=9
    near=D.argmin(1);C=np.zeros((len(BONES),)*2,bool)
    for i,p in enumerate(PAR):
        C[i,i]=1
        if p>=0:C[i,p]=C[p,i]=1
    C[11,14]=C[14,11]=0;D=np.where(C[near],D,9.);W=np.exp(-(D-D.min(1,keepdims=True))/.016);W[W<.02]=0
    head=v[:,1]>1.395;W[head&(np.abs(v[:,0])<.16)]=0;W[head&(np.abs(v[:,0])<.16),4]=1
    b=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,b,1);w/=w.sum(1,keepdims=True);return b,w
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def pack(name,v,t,N,b,w,z,extra=None):
    lo=v.min(0);s=float((v-lo).max());q=np.round((v-lo)/s*65535).astype(np.uint16);W=np.round(w*255).astype(int);W[:,0]+=255-W.sum(1);o=dict(name=name,n=len(v),lo=lo.round(5).tolist(),s=round(s,6),p=b64(q),nn=b64(np.round(N*127).astype(np.int8)),b=b64(b.astype(np.uint8)),w=b64(W.astype(np.uint8)),z=z,i=b64(t.astype(np.uint16)),t=len(t));o.update(extra or {});return o
def part(job):
    name,f,box,h,tri,mode,z,J,cull,extra=job;v,t=mesh(f,*box,h);N=grad(f,v)
    if cull is not None:
        ins=cull(v);t=t[~(ins[t].all(1))];u=np.unique(t);m=np.full(len(v),-1);m[u]=np.arange(len(u));v=v[u];t=m[t]
    out=[]
    for n in(tri if isinstance(tri,(list,tuple)) else[tri]):
        V,T=decimate(v,t,n);V=V.astype(float);
        # collapse can drift off the surface: pull back once
        G=grad(f,V);V=V-G*np.clip(f(V),-.004,.004)[:,None]*.9;G=grad(f,V);T=orient(V,T,G);b,w=weights(V,J,mode);out.append(pack(name,V,T,G,b,w,z,extra))
    return out

JOBS=[]
def _go(i):return part(JOBS[i])
def bake(jobs,n=4):
    import multiprocessing as mp;global JOBS;JOBS=jobs
    with mp.get_context('fork').Pool(n) as P:return P.map(_go,range(len(jobs)),chunksize=1)
