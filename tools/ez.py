import json,base64,numpy as np
a=np.frombuffer(base64.b64decode(json.load(open('docs/data/site.json'))['data']),'<f2').reshape(512,512,2).astype(float)
for x in range(-240,250,10):
    c=a[:,int((x+512)/2)];z=-300+(np.arange(512)+.5)*2;s=next(zz for zz,v in zip(z,c[:,0]) if zz>-100 and v>0);e=max([zz for zz,v in zip(z,c[:,1]) if v>0 and zz<s] or [-999]);print(x,'shore',s,'edge',e,end=' | ')
