import json,urllib.request,sys,os,concurrent.futures as cf
def J(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch'}),timeout=60))
def get(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if os.path.exists(p) and os.path.getsize(p)>0: return
    open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch'}),timeout=120).read())
def tex(n,maps=('Diffuse',),res='1k',out='tx'):
    f=J('https://api.polyhaven.com/files/'+n)
    for m in maps:
        if m in f: get(f[m][res]['jpg']['url'],f'{out}/{n}_{m}.jpg')
def model(n,out='mdl'):
    f=J('https://api.polyhaven.com/files/'+n)['gltf']['1k']['gltf']; get(f['url'],f'{out}/{n}/{n}.gltf')
    for k,v in f['include'].items():
        assert '..' not in k and not k.startswith('/'); get(v['url'],f'{out}/{n}/{k}')
if __name__=='__main__':
    kind,*ns=sys.argv[1:]
    with cf.ThreadPoolExecutor(8) as ex: 
        for n,r in zip(ns,ex.map(lambda n:(tex if kind=='tex' else model)(n),ns)): pass
