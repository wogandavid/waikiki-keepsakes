# scanned materials -> tintable albedo (mean 0.5 linear-ish) + normal.xy/roughness
import os,sys,numpy as np;from PIL import Image
sys.path.insert(0,'tools');import ph
L=['painted_plaster_wall','white_stucco_02','concrete_wall_008','grey_roof_tiles','patio_tiles','stone_wall','wood_planks_grey','dark_wooden_planks','palm_tree_bark','terry_cloth','leafy_grass','clay_roof_tiles_02']
sat=[.4,.3,.4,.15,.5,.5,.6,.8,.7,0,.9,.6]
O='docs/tex';os.makedirs(O,exist_ok=True)
for i,n in enumerate(L):
    ph.tex(n,('Diffuse','nor_gl','Rough'));f=lambda m:np.asarray(Image.open(f'tx/{n}_{m}.jpg').convert('RGB').resize((1024,1024),3)).astype(np.float32)/255
    c=f('Diffuse');c=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);l=c.mean(-1,keepdims=True);c=l+(c-l)*sat[i]
    m=c.reshape(-1,3).mean(0)
    # flatten broad lighting differences so tiles don't show
    from scipy import ndimage as nd
    b=nd.gaussian_filter(c,(90,90,0),mode='wrap');c=c/np.maximum(b,1e-3)*(b*.35+m*.65); c=np.clip(c/m*.36,0,1)
    s=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055);Image.fromarray((s*255+.5).astype(np.uint8)).save(f'{O}/a{i}.jpg',quality=86)
    N=f('nor_gl');R=f('Rough');N[...,2]=R[...,0];Image.fromarray((N*255+.5).astype(np.uint8)).save(f'{O}/n{i}.jpg',quality=88,subsampling=0);print(n,m.round(3),R[...,0].mean().round(2))
