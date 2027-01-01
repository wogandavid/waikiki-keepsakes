"""David, the friend who waits at the catamaran: hooded top, shorts, trainers, sunglasses, short hair swept up. -> docs/data/pal.json"""
import json;from folk import *
B=Body(sw=.158,hw=.082,arm=.248,sh=1.11,wa=1.07,hp=.93,limb=1.10,bust=0,jaw=1.12,neck=1.20);J=B.J;L=B.k['limb']
S,E,W=J['armL'],J['foreL'],J['handL'];U=(W-E)/np.linalg.norm(W-E)
mir=lambda p:np.c_[np.abs(p[:,0]),p[:,1:]]
def hood(p): # lying down the back, gathered round the neck
    q=mir(p);r=curve(q,spl([(0,1.318,-.090),(.050,1.326,-.078),(.082,1.322,-.036),(.078,1.298,.018),(.046,1.262,.062),(.012,1.232,.084)]),np.interp(np.linspace(0,1,41),[0,.35,.75,1],[.034,.032,.022,.013]))
    return su(r,ell(p,A(0,1.262,-.108),(.088,.072,.034)),.03)
hips=lambda p:su(B.torso(p),B.legs(p),.035)
def top(p):
    q=mir(p);d=hips(p)-.021-.016*np.clip((1.12-p[:,1])/.2,0,1)
    a=su(cap(q,S,E,.041*L+.018,.034*L+.020),cap(q,E,W-U*.012,.034*L+.020,.0235*L+.019),.03)
    a=np.maximum(a,(q-W)@U+.004);d=su(d,a,.035)
    # soft folds at the elbow, then snug ribbing at the cuffs and the hem
    d=d+.0016*np.sin(((q-E)@U)*150)*np.exp(-np.linalg.norm(q-E,axis=1)**2/.0030)
    cuff=np.maximum(cap(q,W-U*.05,W,.0235*L+.0135,.0235*L+.0115),np.maximum((q-W)@U-.002,-((q-W)@U)-.040));d=np.where((q-W)@U>-.042,np.maximum(d,cap(q,W-U*.05,W,.0235*L+.016,.0235*L+.0135)),d);d=np.minimum(d,cuff)
    d=np.where(p[:,1]<.900,np.maximum(d,hips(p)-.030),d)
    d=np.maximum(d,.846-p[:,1]);d=np.maximum(d,-ell(p,A(0,1.355,-.010),(.064,.085,.062)));d=np.maximum(d,p[:,1]-1.335)
    w=np.maximum(q[:,0]-(p[:,1]-1.242)*.60,.02-p[:,2])/1.15;d=np.maximum(d,-w)
    # the front pocket
    y=p[:,1];wd=.098-.040*np.clip((y-.945)/.075,0,1);k=np.maximum(np.maximum(q[:,0]-wd,np.abs(y-.965)-.055),.03-p[:,2]);d=np.minimum(d,np.maximum(d-.010,k))
    return su(d,hood(p),.012)
def string(p): # two drawstrings with little ends
    q=mir(p);P=[]
    for i,y in enumerate(np.linspace(1.248,1.108,9)):
        x=.034+.006*i/8;z=.03
        for _ in range(40):z+=max(float(top(np.array([[x,y,z+.0]]))[0]),-.004)*-.8 if top(np.array([[x,y,z]]))[0]>0 else .004
        for _ in range(30):
            v=float(top(np.array([[x,y,z]]))[0]);z+=-v*.7 if v<0 else 0
        P.append((x,y,z+.004))
    return np.minimum(curve(q,P,[.0032]*9),cap(q,A(*P[-1]),A(*P[-1])-A(0,.014,0),.0048,.0044))
SH=lambda p:np.maximum(shorts(B,p,to=.535,o=.014,flare=.026),p[:,1]-.89)
def hair(p): # short at the sides, brushed up and back off the forehead
    y=p[:,1];d=skull(p,.0)-.0030-.0062*np.clip((y-1.45)/.10,0,1);q=mir(p)
    crest=su(ell(p,A(.004,1.612,.050),(.070,.040,.058),rot(-.35,0,0)),ell(p,A(0,1.620,-.015),(.074,.030,.075)),.03)
    a=p[:,0]*1.0+p[:,2]*.25;lock=np.sin(a*105+np.sin(p[:,2]*40)*1.1)*.0052+np.sin(p[:,0]*210+p[:,1]*60)*.0018;crest=crest+lock*np.clip((p[:,1]-1.585)/.03,0,1);d=su(d,crest,.022)
    for x,z,h,t in((-.050,.078,.030,-.25),(-.026,.088,.040,-.10),(.000,.090,.044,.05),(.026,.087,.040,.16),(.050,.076,.030,.30),(-.038,.050,.036,-.2),(.012,.052,.040,.08),(.042,.044,.032,.2)):
        d=su(d,curve(p,spl([(x,1.598,z),(x+t*.02,1.598+h*.62,z+.006),(x+t*.05,1.598+h,z-.020)]),[.0150]*3+[.0130]*6+[.0095]*4+[.0045]*4),.010)
    line=np.maximum((np.maximum((q[:,0]/.0905)**4+(np.abs(y-1.470)/.108)**4,1e-9)**.25-1)*.085,.030-p[:,2]) # a straight-ish hairline
    d=np.maximum(d,-su(line,ell(p,A(0,1.40,.09),(.108,.085,.12)),.015));d=np.maximum(d,-ell(q,A(.115,1.462,.022),(.040,.064,.066)));d=np.maximum(d,1.437+(p[:,2]+.12)*.10-p[:,1]);return d+np.sin(p[:,0]*80+p[:,2]*60)*np.sin(p[:,2]*70)*.0014
GC=A(.0425,1.4870,.1150);GM=rot(.06,.17,0)
def gl(p):
    q=mir(p);k=(q-GC)@GM;w=.0315+.0035*np.clip(k[:,1]/.022,-1,1);d=(np.maximum((np.abs(k[:,0])/w)**4+(np.abs(k[:,1])/.0215)**4,1e-9)**.25-1)*.0215;return q,k,d,k[:,2]+k[:,0]**2*3.5
def lens(p):q,k,d,z=gl(p);return np.maximum(d,np.abs(z)-.0022)
def frame(p):
    q,k,d,z=gl(p);r=np.maximum(np.abs(d)-.0042-.0016*np.clip(k[:,1]/.02,0,1),np.abs(z)-.0042);br=curve(q,[(0,1.4945,.1200),(.012,1.4955,.1190)],[.0042,.0042]);tm=curve(q,spl([(.0745,1.498,.1020),(.097,1.497,.072),(.1085,1.492,.016),(.107,1.478,-.022)]),[.0048]*25);return np.minimum(np.minimum(r,br),tm)
def sock(p):
    q=mir(p);F=J['ftL'];return np.maximum(cap(q,F+A(0,.05,0),F+A(0,-.02,0),.031*L+.007,.040),np.maximum(q[:,1]-(F[1]+.036),F[1]-q[:,1]))
def sole(p): # chunky
    q=mir(p);F=J['ftL'];z=q[:,2]-F[2];w=.045+.006*np.sin(np.clip((z+.05)/.2,0,1)*3.14)+.004*np.clip(z/.1,0,1);c=F[0]+.004*np.clip(z/.1,0,1);d=np.sqrt(((q[:,0]-c)/w)**2+((z-.048)/.120)**2+1e-9);d=(d-1)*w*.9;h=.038+.10*np.clip(z-.10,0,1)+.06*np.clip(-z-.02,0,1);return np.maximum(np.maximum(d,q[:,1]-h),-q[:,1])
def lace(p):
    q=mir(p);F=J['ftL'];d=np.full(len(p),9.)
    for z,y in((.030,-.004),(.046,-.011),(.062,-.018)):d=np.minimum(d,curve(q,[(F[0]-.020,F[1]+y-.007,F[2]+z),(F[0]+.003,F[1]+y+.002,F[2]+z),(F[0]+.024,F[1]+y-.008,F[2]+z)],[.0032]*3))
    return d
SL=lambda p:np.maximum(shoes(B,p)-.002,.028-p[:,1])
allskin=lambda p:su(su(su(B.head(p),B.torso(p),.03),B.arms(p),.035),np.minimum(B.hands(p),B.legs(p)),.012)
neckhead=lambda p:su(B.head(p),B.torso(p),.03)
under=lambda v:np.minimum(top(v)+.002,np.maximum(SH(v)-.002,v[:,1]-.90))<-.006
if __name__=='__main__':
    R=bake([('head',neckhead,((-.13,1.36,-.13),(.13,1.64,.15)),.0032,3600,'body','skin',J,lambda v:hair(v)<-.006,None),
     ('skin',allskin,((-.62,.03,-.16),(.62,1.37,.17)),.0050,4200,'body','skin',J,lambda v:under(v)|(v[:,1]>1.372),None),
     ('feet',B.feet,((-.16,-.005,-.10),(.16,.13,.14)),.0038,800,'body','skin',J,lambda v:v[:,1]>.115,None),
     ('top',top,((-.62,.83,-.19),(.62,1.38,.17)),.0042,5600,'body','top',J,None,None),
     ('string',string,((-.06,1.07,.05),(.06,1.27,.16)),.0018,420,'torso','string',J,None,None),
     ('shorts',SH,((-.24,.51,-.17),(.24,1.0,.17)),.0050,1500,'torso','shorts',J,None,None),
     ('sock',sock,((-.16,.07,-.09),(.16,.13,.06)),.0035,300,'body','sock',J,None,None),
     ('kick',SL,((-.17,.02,-.09),(.17,.125,.17)),.0038,1400,'body','kick',J,None,None),
     ('sole',sole,((-.17,-.01,-.11),(.17,.06,.18)),.0038,800,'body','sole',J,None,None),
     ('lace',lace,((-.13,.04,-.0),(.13,.10,.08)),.0018,360,'body','lace',J,None,None),
     ('hair',hair,((-.14,1.38,-.15),(.14,1.70,.17)),.0032,4200,'head','hair',J,None,None),
     ('lens',lens,((-.09,1.455,.085),(.09,1.52,.14)),.0016,500,'head','shade',J,None,None),
     ('frame',frame,((-.13,1.45,-.04),(.13,1.53,.14)),.0019,1500,'head','frame',J,None,None)])
    out=dict(bones=BONES,par=PAR,J=[J[k].round(5).tolist() for k in BONES],parts=[r[0] for r in R]);json.dump(out,open('docs/data/pal.json','w'),separators=(',',':'));print([(q['name'],q['n'],q['t']) for q in out['parts']])
