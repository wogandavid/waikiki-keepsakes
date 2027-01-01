import json;from folk import *
W=dict();M=dict(sw=.162,hw=.082,arm=.25,sh=1.14,wa=1.10,hp=.93,limb=1.13,bust=0,jaw=1.14,neck=1.22)
def merge2(*f):return lambda p:np.minimum.reduce([g(p) for g in f])
def slip(b,p):
    return np.maximum(soles(b,p)*1.,-9)
T=[dict(n='swim',k=W,wear=[('top',lambda b,p:tank(b,p))],hair=hair_long,bare=1),
   dict(n='dress',k=W,wear=[('top',lambda b,p:dress(b,p))],hair=hair_bob,hat=sunhat),
   dict(n='tee',k=W,wear=[('top',lambda b,p:tee(b,p,v=0)),('bottom',lambda b,p:shorts(b,p,to=.62))],hair=pony),
   dict(n='swim2',k=W,wear=[('top',lambda b,p:tank(b,p))],hair=lambda p:np.minimum(hair_up(p),bun(p)),bare=1),
   dict(n='trunks',k=M,wear=[('bottom',lambda b,p:shorts(b,p,to=.53,flare=.03,top=.96))],hair=hair_short,bare=1),
   dict(n='aloha',k=M,wear=[('top',lambda b,p:tee(b,p,hem=.83,sl=.6,o=.018,flare=.02,v=1,deep=1.20)),('bottom',lambda b,p:shorts(b,p,to=.50,flare=.03))],hair=hair_short),
   dict(n='rash',k=M,wear=[('top',lambda b,p:tee(b,p,hem=.88,sl=.55,o=.010,v=0,loose=.4)),('bottom',lambda b,p:shorts(b,p,to=.53,flare=.03))],hair=hair_short,hat=capp)]
jobs=[];own=[]
for i,t in enumerate(T):
    B=Body(**t['k']);J=B.J;ws=t['wear'];cov=(lambda ws,B:lambda v:np.minimum.reduce([g(B,v) for _,g in ws])<-.004)(ws,B);hr=t['hair'];ht=t.get('hat')
    def add(name,f,box,h,tri,mode,z,cull=None):jobs.append((name,f,box,h,tri,mode,z,J,cull,None));own.append(i)
    add('skin',B.skin,((-.66,-.005,-.16),(.66,1.64,.17)),.006,[2100,460],'body','skin',(lambda c,hr:lambda v:c(v)|((v[:,1]>1.40)&(hr(v)<-.006)))(cov,hr))
    for z,g in ws:add('w_'+z,(lambda g,B:lambda p:g(B,p))(g,B),((-.46,.45,-.36),(.46,1.36,.36)),.006,[620,170],'torso',z)
    add('hair',(lambda hr,ht:(lambda p:np.maximum(hr(p),-.0+(p[:,1]-1.600)) if ht else hr(p)))(hr,ht),((-.17,1.15,-.26),(.17,1.67,.15)),.0045,[620,120],'head','hair')
    if ht:add('hat',ht,((-.27,1.40,-.27),(.27,1.70,.27)),.0045,[420,130],'head','hat')
R=bake(jobs);out=[]
for i,t in enumerate(T):out.append(dict(n=t['n'],J=[Body(**t['k']).J[k].round(4).tolist() for k in BONES],lod=[[r[l] for r,o in zip(R,own) if o==i] for l in(0,1)]))
json.dump(dict(par=PAR,types=out),open('docs/data/npc.json','w'),separators=(',',':'));print([[sum(q['t'] for q in l) for l in o['lod']] for o in out])
