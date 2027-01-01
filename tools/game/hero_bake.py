import sys,json;from folk import *
B=Body();J=B.J
T=lambda p:tee(B,p);S=lambda p:shorts(B,p,to=.655)
def lens(p):
    q=p.copy();q[:,0]=np.abs(q[:,0]);c=A(.043,1.640,.050);M=rot(-.95,.16,-.10);k=(q-c)@M;d=np.maximum((np.abs(k[:,0])/.034)**3+(np.abs(k[:,1])/.026)**3,1e-9)**(1/3)-1;return np.maximum(d*.026,np.abs(k[:,2]+k[:,0]**2*2.5)-.0022)
def frame(p):
    q=p.copy();q[:,0]=np.abs(q[:,0]);c=A(.043,1.640,.050);M=rot(-.95,.16,-.10);k=(q-c)@M;d=(np.maximum((np.abs(k[:,0])/.034)**3+(np.abs(k[:,1])/.026)**3,1e-9)**(1/3)-1)*.026;r=np.hypot(d,k[:,2]+k[:,0]**2*2.5)-.0036;br=curve(q,[(0,1.6485,.062),(.012,1.648,.060)],[.0034,.0034]);tm=curve(q,spl([(.077,1.632,.046),(.103,1.606,.010),(.110,1.560,-.030),(.109,1.530,-.048)]),[.0034]*25);return np.minimum(np.minimum(r,br),tm)
BC=A(-.186,.835,.030);BM=rot(0,-1.35,0)@rot(0,0,.04)
bag=lambda p:rbox(p,BC,(.046,.086,.017),.013,BM)
flap=lambda p:np.maximum(rbox(p,BC,(.0475,.0875,.0185),.013,BM),(BC[1]+.030)-p[:,1])
clasp=lambda p:ell(p,BC+BM@A(0,.030,-.019),(.006,.006,.004))
def strapmesh():
    a,b=A(.098,1.272,0),A(-.176,.918,.022);c=(a+b)/2;u=(a-b)/np.linalg.norm(a-b);v=A(0,0,1.);v=v-u*(v@u);v/=np.linalg.norm(v);n=np.cross(u,v);P=[]
    f=lambda p:np.minimum(T(p),rbox(p,A(BC[0],.80,BC[2]),(.02,.115,.03),.01))
    for k in range(96):
        h=k/96*2*np.pi;d=u*np.cos(h)+v*np.sin(h);r=.42
        for _ in range(60):r-=max(float(f((c+d*r)[None])[0]),0)*.8
        P.append((np.cos(h)*(r+.0045),np.sin(h)*(r+.0045)))
    from scipy.spatial import ConvexHull;P=np.array(P);H=P[ConvexHull(P).vertices];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[H,H[:1]],axis=0),axis=1))];H2=np.r_[H,H[:1]];s=np.linspace(0,L[-1],73)[:-1];Q=np.stack([np.interp(s,L,H2[:,i]) for i in(0,1)],1);m=len(Q);V=[];N=[];I=[]
    for i,q in enumerate(Q):
        d=Q[(i+1)%m]-Q[i-1];d/=np.linalg.norm(d);o=np.array([d[1],-d[0]]);o=o if o@q>0 else -o;pt=c+u*q[0]+v*q[1];no=u*o[0]+v*o[1];w=.0085
        for a_,b_ in((-w,0),(w,0),(w,.0035),(-w,.0035)):V.append(pt+n*a_+no*b_);N.append(no*(1 if b_ else .2)+n*np.sign(a_)*.5)
        for k in range(4):e=(k+1)%4;j=(i+1)%m;I+=[[i*4+k,i*4+e,j*4+k],[i*4+e,j*4+e,j*4+k]]
    V=np.array(V);N=np.array(N);N/=np.linalg.norm(N,axis=1,keepdims=True);I=orient(V,np.array(I),N);b,w=weights(V,J,'torso');return pack('strap',V,I,N,b,w,'strap')
inT=lambda v:T(v+0)<-.006
near=lambda v:np.minimum(T(v),np.maximum(S(v),v[:,1]-.98))<-.006
body=lambda p:su(su(su(B.torso(p),B.arms(p),.035),B.hands(p),.012),np.maximum(su(B.torso(p),B.legs(p),.035),.04-p[:,1]),.01)
def neckhead(p):return su(B.head(p),B.torso(p),.03)
def allskin(p):return su(su(neckhead(p),B.arms(p),.035),np.minimum(B.hands(p),B.legs(p)),.012)
HB=((-.13,1.36,-.13),(.13,1.64,.15))
if __name__=='__main__':
    jobs=[('head',neckhead,HB,.0030,5200,'body','skin',J,lambda v:(hair_up(v)<-.006),None),
     ('skin',allskin,((-.60,.03,-.15),(.60,1.37,.16)),.0045,7400,'body','skin',J,lambda v:near(v)|(v[:,1]>1.372),None),
     ('feet',B.feet,((-.16,-.005,-.10),(.16,.13,.14)),.0035,900,'body','skin',J,lambda v:v[:,1]>.115,None),
     ('tee',T,((-.40,.90,-.15),(.40,1.36,.15)),.0034,3400,'torso','top',J,None,None),
     ('shorts',S,((-.22,.63,-.16),(.22,1.0,.16)),.0045,1500,'torso','shorts',J,None,None),
     ('shoes',lambda p:shoes(B,p),((-.16,.01,-.09),(.16,.125,.16)),.0035,1500,'body','shoe',J,None,None),
     ('soles',lambda p:soles(B,p),((-.16,-.01,-.10),(.16,.04,.17)),.0035,700,'body','sole',J,None,None),
     ('hair',lambda p:hair_up(p),((-.14,1.36,-.15),(.14,1.67,.14)),.0030,4600,'head','hair',J,None,None),
     ('strands',strands,((-.13,1.33,-.0),(.13,1.64,.12)),.0022,1500,'head','hair',J,None,None),
     ('bun',bun,((-.08,1.41,-.22),(.08,1.56,-.07)),.0030,1300,'tail','hair',J,None,None),
     ('lens',lens,((-.10,1.59,-.0),(.10,1.70,.11)),.0018,700,'head','lens',J,None,None),
     ('frame',frame,((-.13,1.50,-.07),(.13,1.70,.11)),.0020,1500,'head','frame',J,None,None)]
    bagj=[('bag',bag,((-.24,.73,-.05),(-.14,.94,.11)),.003,500,'torso','bag',J,None,None),('flap',flap,((-.24,.83,-.05),(-.14,.94,.11)),.003,400,'torso','flap',J,None,None),('clasp',clasp,((-.24,.84,-.0),(-.14,.89,.08)),.0018,120,'torso','frame',J,None,None)]
    R=bake(jobs+bagj)
    out=dict(bones=BONES,par=PAR,J=[J[k].round(5).tolist() for k in BONES],parts=[r[0] for r in R]+[strapmesh()])
    json.dump(out,open('docs/data/hero.json','w'),separators=(',',':'));print([(q['name'],q['n'],q['t']) for q in out['parts']])
