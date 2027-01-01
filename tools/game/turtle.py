"""A green sea turtle (honu) from smooth-blended shapes: shell, soft body, front and rear flippers as separate rigid parts. +z forward, y up, metres."""
import json,numpy as np,sys
from folk import A,cap,ell,su,sm,rot,mesh,decimate,grad,orient,b64
def shell(p):
    q=p.copy();z=q[:,2];t=np.clip((-z+.02)/.52,0,1);f=np.clip((z-.20)/.28,0,1);q[:,0]=q[:,0]/(1-.42*t**1.7-.10*f**2)
    d=ell(q,A(0,-.015,0),(.375,.185,.490));d=sm(d,-(p[:,1]+.030+.05*np.clip(-z-.2,0,1)),.03) # dome
    rim=ell(q,A(0,-.022,-.005),(.405,.026,.515));d=su(d,rim,.035)
    ke=cap(p,A(0,.158,.20),A(0,.128,-.30),.012,.008);d=su(d,ke,.05)
    # scalloped back edge, a notch over the neck
    a=np.arctan2(p[:,0],-z);d=d+.006*np.clip(-z*2.2,0,1)*np.abs(np.sin(a*9))*(np.hypot(q[:,0],z)>.33);return sm(d,-ell(p,A(0,-.03,.535),(.095,.08,.07)),.03)
def body(p):
    q=p.copy();t=np.clip((-p[:,2]+.02)/.5,0,1);q[:,0]=q[:,0]/(1-.40*t**1.7);d=ell(q,A(0,-.055,0),(.345,.075,.455))
    d=su(d,cap(p,A(0,-.045,.34),A(0,-.008,.585),.098,.062),.05);s=p.copy();s[:,0]=np.abs(s[:,0]);d=su(d,ell(s,A(.235,-.045,.315),(.10,.055,.10)),.05);d=su(d,ell(s,A(.165,-.050,-.375),(.085,.045,.09)),.05)
    h=ell(p,A(0,.012,.640),(.064,.062,.092));h=su(h,ell(p,A(0,-.012,.712),(.043,.040,.048)),.035);h=su(h,ell(s,A(.042,-.008,.655),(.028,.036,.05)),.03);h=su(h,ell(s,A(.046,.032,.678),(.020,.020,.026)),.02) # brow
    h=sm(h,-cap(s,A(.062,-.0165,.700),A(0,-.0125,.768),.0035,.0035),.006) # mouth line
    d=su(d,h,.035);d=su(d,cap(p,A(0,-.06,-.42),A(0,-.075,-.56),.030,.008),.04);return d
def flat(p,P,W,T,k=.03):
    """blade along a polyline in the xz plane: half-widths W, thicknesses T"""
    d=None;q=p.copy()
    for i in range(len(P)-1):
        a,b=A(*P[i]),A(*P[i+1]);u=b-a;t=np.clip(((q-a)@u)/(u@u),0,1);c=a+t[:,None]*u;w=W[i]+(W[i+1]-W[i])*t;h=T[i]+(T[i+1]-T[i])*t;r=q-c;l=np.hypot(r[:,0],r[:,2]);e=(np.sqrt((l/w)**2+(r[:,1]/h)**2)-1)*np.minimum(h,w)*1.0;d=e if d is None else su(d,e,k)
    return d
def front(p):
    d=flat(p,[(-.04,0,0),(.10,0,.045),(.215,0,.035),(.33,0,-.055),(.435,0,-.175),(.500,0,-.300)],[.070,.066,.072,.064,.046,.014],[.034,.028,.021,.015,.010,.005]);return d
def rear(p):return flat(p,[(-.03,0,.03),(.06,0,-.03),(.125,0,-.105),(.150,0,-.185)],[.055,.058,.066,.034],[.026,.018,.012,.006])
def bake(name,f,lo,hi,h,n):
    v,t=mesh(f,lo,hi,h);V,T=decimate(v,t,n);V=V.astype(float);G=grad(f,V);V-=G*np.clip(f(V),-.004,.004)[:,None]*.9;G=grad(f,V);T=orient(V,T,G);lo=V.min(0);s=float((V-lo).max());print(name,len(V),len(T),V.min(0).round(3),V.max(0).round(3))
    return dict(n=len(V),lo=lo.round(5).tolist(),s=round(s,6),p=b64(np.round((V-lo)/s*65535).astype(np.uint16)),nn=b64(np.round(G*127).astype(np.int8)),i=b64(T.astype(np.uint16)))
D=dict(shell=bake('shell',shell,(-.47,-.10,-.58),(.47,.24,.56),.0065,5200),body=bake('body',body,(-.42,-.18,-.62),(.42,.13,.80),.0055,6200),front=bake('front',front,(-.14,-.07,-.36),(.56,.07,.16),.0045,2200),rear=bake('rear',rear,(-.12,-.06,-.26),(.24,.06,.12),.0045,1200))
json.dump(D,open('docs/data/turtle.json','w'));import os;print(os.path.getsize('docs/data/turtle.json'))
