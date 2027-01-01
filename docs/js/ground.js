// Beach + ocean drawn as one continuous surface: bed elevation plus water depth. A nested clipmap grid follows the camera.
import { THREE, NOISE } from './gpu.js';
import { SITE_GLSL } from './site.js';
import { WINDOW_GLSL } from './swe.js';
import { SKY_GLSL } from './sky.js';
import { PATCH } from './ripples.js';
import { shared } from './render.js';

const HALF = 48, S0 = .04, LEVELS = 15;
function clipmap() {
  const pos = [], idx = [], n = HALF * 2 + 1;
  for (let l = 0; l < LEVELS; l++) {
    const base = pos.length / 3; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pos.push(i - HALF, j - HALF, l);
    const hole = HALF / 2 - 1;
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      const x = i - HALF, z = j - HALF; if (l && x >= -hole && x + 1 <= hole && z >= -hole && z + 1 <= hole) continue;
      const a = base + j * n + i, b = a + 1, c = a + n, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); return g;
}

const COMMON = SITE_GLSL + WINDOW_GLSL + `
uniform vec2 uBoat; uniform vec4 uRide; uniform sampler2D uBed,uSurf,uSandT,uChurn; uniform vec3 uCam; uniform float uSandN,uSandDx; uniform vec2 uSandO;
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
  #define HH(a) fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453)
  return mix(mix(HH(i),HH(i+vec2(1,0)),f.x),mix(HH(i+vec2(0,1)),HH(i+vec2(1,1)),f.x),f.y); }
// swell seaward of the simulated strip, including the outer reef break (the white lines at Canoes and Queens)
vec2 outer(vec2 p,float d,float t){
  float e=swell(p,d,t), P=smoothstep(.42,.66,vn(vec2(p.x*.0062+3.1,1.7)))*smoothstep(-900.,-500.,p.x)*smoothstep(1500.,900.,p.x); P*=smoothstep(14.,60.,length(p-uBoat));
  float Z=smoothstep(140.,205.,d); float env=mix(1.,1.35+1.15*P,Z)*mix(1.,.75,smoothstep(420.,900.,d)); float y=e*env; y+=.30*y*abs(y)*Z*P;
  float zone=P*smoothstep(150.,178.,d)*smoothstep(330.,262.,d), f=0.; if(zone>.01){ for(int k=0;k<4;k++){ float ek=swell(p,d,t-float(k)*1.15); f=max(f,smoothstep(.20,.42,ek)*(1.-float(k)*.24)); } f*=zone; }
  return vec2(y,f); }
// one rolling wave for the outrigger to ride: x height, y whitewater (clean in front of the canoe, broken behind and to the sides)
vec2 ride(vec2 p){ if(uRide.w<.01) return vec2(0); vec2 q=p-uRide.xy,T=vec2(sin(uRide.z),cos(uRide.z)); float s=dot(q,T),l=dot(q,vec2(T.y,-T.x)),a=uRide.w*exp(-l*l/1200.); float y=a*exp(-s*s/(s>0.?36.:90.));
  float n=vn(vec2(l*.55,s*.30-uRide.x*.3))*.6+vn(p*1.9)*.4, w=smoothstep(3.5,9.,abs(l)+n*3.); float f=smoothstep(.55,1.0,a)*(w*smoothstep(3.6,1.6,s)*smoothstep(-15.,-2.,s)+(1.-w)*smoothstep(-5.5,-8.5,s)*smoothstep(-20.,-9.,s)*.8); return vec2(y,smoothstep(.22,.62,f*(.45+n))); }
float beachBreath(vec2 p,float t){ return .10+.17*sin(t*.52+p.x*.021)+.07*sin(t*.83+p.x*.05); }
vec2 sandUv(vec2 p){ return p/(uSandN*uSandDx); }
float sandMask(vec2 p){ vec2 l=p/uSandDx-uSandO, e=min(l,uSandN-l)*uSandDx; return smoothstep(.05,1.2,min(e.x,e.y)); }
// two rotated copies of the trodden-sand tile, height-blended so the repeat never lines up
vec4 churn(vec2 p,float lod){ vec2 q=mat2(.829,.559,-.559,.829)*p; float m=smoothstep(.35,.65,vn(p*.33)); vec4 a=textureLod(uChurn,p/5.12,lod), b=textureLod(uChurn,q/6.3+.37,lod);
  b.yz=vec2(dot(b.yz,vec2(.829,.559)),dot(b.yz,vec2(-.559,.829))); return mix(a,b,m); }
`;

const VERT = `
precision highp float; precision highp sampler2D; in vec3 position; uniform mat4 projectionMatrix,viewMatrix; out vec3 vP;
` + COMMON + `
uniform sampler2D uTraceF,uTraceD;
void main(){
  float s=${S0}*exp2(position.z); vec2 snap=floor(uCam.xz/(2.*s))*2.*s, g=position.xy, m=abs(g)/${HALF}.; float w=smoothstep(.7,.94,max(m.x,m.y)); g-=mod(g,2.)*w; vec2 p=snap+g*s;
  vec2 sd=siteDist(p); float d=sd.x,B=bedOf(p,d),win=winMask(p,10.); float far=length(p-uCam.xz);
  vec2 O=outer(p,d,uTime); float e=d>0.?mix(beachBreath(p,uTime),O.x,smoothstep(0.,40.,d)):beachBreath(p,uTime); float y=max(B,e);
  if(win>0.){ float h=texture(uSurf,winUv(p)).x, b=texture(uBed,winUv(p)).x; float ys=b+h; vec4 tf=texture(uTraceF,winUv(p)); float damp=tf.w; if(far<90.){ vec2 cq=p-texture(uTraceD,winUv(p)).xy; float lump=(vn(cq*1.15)-.45)*.6+(vn(cq*2.9+4.)-.5)*.32+(vn(cq*6.1)-.5)*.14; ys+=lump*smoothstep(.45,1.2,tf.x)*smoothstep(.10,.40,h)*.30*smoothstep(90.,50.,far); } 
    if(far<12.){ float k=smoothstep(12.,8.,far); float dry=(1.-smoothstep(.0,.6,damp))*smoothstep(.55,.95,b); ys+=k*(1.-smoothstep(0.,.02,h))*(textureLod(uSandT,sandUv(p),0.).x*sandMask(p)+churn(p,3.).x*dry); }
    y=mix(y,ys,win); }
  if(d>4.) y+=ride(p).x*smoothstep(4.,26.,d);
  if(sd.y>0.) y=max(y,mix(y,2.05,smoothstep(0.,.8,sd.y)));
 vP=vec3(p.x,y,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`;

const FRAG = glsl => `
precision highp float; precision highp sampler2D; in vec3 vP; out vec4 o;
` + COMMON + SKY_GLSL + glsl + `
uniform sampler2D uTraceF,uTraceD,uFoamT,uR0,uR1,uR2,uShadow; uniform float uPix; uniform vec4 uTorch[6]; uniform vec3 uTorchC;
#define wt(s,p) texBicubic(s,winUv(p),uN)
float shadowOf(vec3 P,vec3 n){ return sunShadow(uShadow,P,n,uSun,.02); }
float ridge(vec2 p){ return 1.-abs(vn(p)*2.-1.); }
// light net on the bottom of clear shallows
float net(vec2 p,float t){ vec2 q=p*1.15+vec2(vn(p*.9+t*.35),vn(p*.9+7.-t*.3))*1.3; float a=ridge(q+vec2(t*.22,0.)),b=ridge(q*1.27+vec2(5.,-t*.26)); return smoothstep(.80,.90,min(a,b)+.10*max(a,b)); }
void main(){
  vec2 p=vP.xz; vec3 V=uCam-vP; float dist=length(V); V/=dist; V.y=max(V.y,.0008); float px=dist*uPix, pl=px/max(V.y,.03);
  vec2 sd=siteDist(p); float d=sd.x; float win=winMask(p,10.);
  float B=0.,h=0.,foam=0.,turb=0.,film=0.,damp=0.; vec2 gb=vec2(0),gw=vec2(0); vec4 dr=vec4(0);
  if(win<1.){ float e=.5; B=bedOf(p,d); gb=vec2(bedOf(p+vec2(e,0),siteDist(p+vec2(e,0)).x)-B,bedOf(p+vec2(0,e),siteDist(p+vec2(0,e)).x)-B)/e; 
    float q=max(1.,px*.7); vec2 O=outer(p,d,uTime); float br=beachBreath(p,uTime), k=smoothstep(0.,40.,d); float E=mix(br,O.x,k); h=max(0.,E-B); 
    gw=d>0.?vec2(outer(p+vec2(q,0),siteDist(p+vec2(q,0)).x,uTime).x-O.x,outer(p+vec2(0,q),siteDist(p+vec2(0,q)).x,uTime).x-O.x)/q*k:vec2(0); if(h<=0.)gw=gb;
    foam=O.y*step(100.,d)*1.25+smoothstep(.30,.02,h)*step(1e-4,h)*.55*step(d,20.); turb=smoothstep(.8,.1,h)*.5; film=smoothstep(.55,.28,B); damp=smoothstep(.95,.75,B); }
  if(win>0.){ vec2 u=winUv(p); vec4 b=wt(uBed,p),s=wt(uSurf,p),f=wt(uTraceF,p); float n=vn(p*2.7)*.6+vn(p*9.)*.4-.5;
    B=mix(B,b.x,win);gb=mix(gb,b.yz,win);h=mix(h,max(0.,s.x),win);gw=mix(gw,s.yz,win);foam=mix(foam,f.x,win);turb=mix(turb,f.y,win);film=mix(film,f.z,win);damp=mix(damp,smoothstep(.02,.85,f.w+n*.25),win);dr=texture(uTraceD,u)*win; }
  if(uRide.w>.01&&d>4.){ float q=max(.6,px*.7),k=smoothstep(4.,26.,d); vec2 r=ride(p); gw+=vec2(ride(p+vec2(q,0)).x-r.x,ride(p+vec2(0,q)).x-r.x)/q*k; foam=max(foam,r.y*k); }
  float land=smoothstep(.45,.8,sd.y), wet=smoothstep(.0006,.006,h); vec3 up=normalize(vec3(-gb.x,1.,-gb.y)); float sh=shadowOf(vP+vec3(0,.03,0),up); vec2 S2=normalize(uSun.xz);
  // ---------------- sand: two or three flat tones, soft footprints, a clean tide line
  float sm=sandMask(p)*smoothstep(26.,16.,dist); vec4 st=sm>0.?texture(uSandT,sandUv(p))*sm:vec4(0); float dry=(1.-smoothstep(.3,.7,damp))*smoothstep(.45,.85,B)*(1.-wet);
  float w1=vn(p*.16)*.6+vn(p*.47+3.)*.3+vn(p*1.6)*.1; vec3 sandC=mix(vec3(.80,.62,.375),vec3(.90,.735,.48),smoothstep(.44,.50,w1)); sandC=mix(sandC,vec3(.95,.81,.575),smoothstep(.60,.64,w1)*.7);
  float clod=clamp(log2(max(pl*.45,px)/.005),2.5,9.); vec4 ch=churn(p,clod); vec2 sl0=ch.yz*dry*smoothstep(34.,10.,dist)+st.yz*1.4; float rel=dot(-sl0,S2)*(1.-.4*uSun.y); 
  sandC*=1.-.13*smoothstep(.10,.18,-rel)+.07*smoothstep(.12,.20,rel); sandC=mix(sandC,sandC*vec3(.66,.60,.62),smoothstep(.0030,.0085,-st.x)*.9);
  { vec2 g=floor(p*16.),f=fract(p*16.)-.5; float r=fract(sin(dot(g,vec2(127.1,311.7)))*43758.5); sandC=mix(sandC,r>.985?vec3(1.):vec3(.62,.46,.30),step(.965,r)*smoothstep(.20,.14,length(f+(r-.98)*9.))*smoothstep(14.,5.,dist)*.55); }
  float dk=smoothstep(.36,.46,damp)*.6+smoothstep(.62,.72,damp)*.4; sandC=mix(sandC,vec3(.60,.435,.27),dk*.85); 
  if(land>0.){ float g=vn(p*.35)*.5+vn(p*2.2)*.3+vn(p*vec2(9.,5.))*.2; vec3 lw=mix(vec3(.20,.42,.10),vec3(.33,.56,.14),smoothstep(.44,.50,g)); lw=mix(lw,vec3(.46,.66,.20),smoothstep(.60,.64,g)); sandC=mix(sandC,lw,land); }
  float nl=smoothstep(.0,.05,dot(up,uSun)); vec3 tor=vec3(0); for(int i=0;i<6;i++){ vec3 t=uTorch[i].xyz-vP; float r2=dot(t,t); if(uTorch[i].w>0.&&r2<400.)tor+=vec3(1.,.55,.20)*uTorch[i].w*1.6*(smoothstep(60.,30.,r2)*.35+smoothstep(16.,9.,r2)*.4); }
  vec3 L=sandC*(cShade*1.02+uSunE*nl*sh+tor); float mist=film*(1.-land)*(1.-wet);
  vec3 R=reflect(-V,normalize(vec3(-gb.x*.3,1.,-gb.y*.3))); R.y=abs(R.y)+.01;
  if(mist>.01){ float F=.16+.62*pow(1.-V.y,2.5); L=mix(L,skyL(normalize(R),3.),F*smoothstep(.25,.65,mist)); }
  // ---------------- water: flat pools of colour by depth, crisp foam
  if(wet>.001){
    float fadeN=smoothstep(140.,20.,dist); vec4 r0=texture(uR0,p/${PATCH[0]}),r1=texture(uR1,p/${PATCH[1]}); vec2 rp=(r0.yz+r1.yz*.7)*smoothstep(.03,.5,h); vec2 sl=gw+rp*.8; vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
    float dep=max(.12-B,0.), wob=(vn(p*.12+uTime*.03)-.5)*.35; float t1=smoothstep(.05,.55,h), t2=smoothstep(.7,2.4,dep*(1.+wob)+d*.0065);
    vec3 under=sandC*vec3(.72,1.,.96)*(cShade+uSunE*.85); under+=uSunE*vec3(.75,.9,.7)*net(p+rp*.5,uTime)*smoothstep(.06,.25,h)*smoothstep(70.,14.,dist)*.55*sh;
    float reef=smoothstep(.50,.56,vn(p*.055)*.65+vn(p*.19+4.)*.35)*smoothstep(28.,60.,d); 
    vec3 c=mix(under*vec3(.93,1.,1.),cShal*mix(vec3(1.),under/max(cShal,.05),.22),t1*.88); c=mix(c,cSea,t2); c=mix(c,mix(cSea,cShal,.25)*vec3(.72,.86,.86),reef*.5*(1.-t2*.5)); c*=mix(vec3(.72,.78,.88),vec3(1),mix(1.,sh,smoothstep(.0,.05,uSun.y)));
    // painted facets on the swell
    float fc=dot(rp,S2)*1.6+dot(gw,S2)*.9; c*=1.+(.12*smoothstep(.05,.09,fc)-.10*smoothstep(.05,.09,-fc))*fadeN; float lines=vn(vec2(p.x*.05,p.y*.45+uTime*.25)+vn(p*.07)*2.); c*=1.+.055*(smoothstep(.62,.66,lines)-smoothstep(.36,.32,lines))*smoothstep(15.,60.,dist);
    // light coming through the wave face
    float face=smoothstep(.10,.22,length(gw))*smoothstep(.10,.35,h)*smoothstep(-.1,.25,dot(normalize(gw+1e-5),-V.xz)*-1.+.2); c=mix(c,cShal*1.12,face*.75);
    float nv=max(dot(N,V),0.),F=.02+.66*pow(1.-nv,3.6); vec3 Rw=reflect(-V,N); Rw.y=abs(Rw.y)+.01; c=mix(c,skyL(normalize(Rw),2.5),F);
    // sun path: loose dashes of light that tighten toward the sun
    if(uSunE.x>.01){ vec2 e=-V.xz/max(length(V.xz),1e-4); float az=atan(e.x*S2.y-e.y*S2.x,dot(e,S2)); float wd=mix(.075,.34,smoothstep(.05,.7,uSun.y)); float path=exp(-az*az/(wd*wd))*step(0.,dot(e,S2)); float down=abs(V.y-uSun.y); path*=mix(1.,smoothstep(.55,.05,down),smoothstep(.12,.5,uSun.y)); path*=mix(1.,.5,smoothstep(.1,.6,uSun.y));
      float lr=log(max(dist,1.)); float dn=vn(vec2(az*70.+vn(vec2(lr*9.,uTime*.7))*2.,lr*34.+uTime*.6))*.6+vn(vec2(az*160.,lr*80.-uTime*1.3))*.4; float dash=smoothstep(1.-path*.62,1.-path*.62+.05,dn+.12); c=mix(c,mix(cSun,vec3(1.,.98,.90),.45)*1.18,dash*sh*smoothstep(.05,.2,h)); c+=cSun*path*.13*smoothstep(0.,.1,uSun.y+.03);
      vec2 g=p*2.3,gi=floor(g); float r=fract(sin(dot(gi,vec2(41.7,289.3)))*43758.5); vec2 k=fract(g)-.5-(vec2(r,fract(r*57.))-.5)*.6; float tw=pow(max(sin(uTime*2.2+r*60.),0.),14.); float star=smoothstep(.5,.0,abs(k.x)*14.+abs(k.y)*3.)+smoothstep(.5,.0,abs(k.y)*14.+abs(k.x)*3.); c+=vec3(1.,.97,.88)*star*tw*step(.72,r)*smoothstep(28.,8.,dist)*smoothstep(.15,.4,h)*sh; }
    // foam: solver density cut hard through the lace pattern
    float P0=fract(uTime/5.),P1=fract(uTime/5.+.5),w0=1.-abs(2.*P0-1.); vec3 f0=texture(uFoamT,(p-dr.xy)/4.2).rgb,f1=texture(uFoamT,(p-dr.zw)/4.2+.37).rgb,fm=mix(f1,f0,w0); float pat=clamp((fm.r-.34)*1.15+.42+(vn((p-dr.xy)*1.3)-.5)*.35,0.,1.); float fF=clamp(foam*(.72+.42*vn((p-dr.xy)*.42)+.2*fm.b),0.,1.25); float aa=clamp(px*.9,.03,.45); float cov=smoothstep(1.-fF,1.-fF+aa,pat)*smoothstep(.04,.16,fF);
    float edge=smoothstep(.0,.006,h)*(1.-smoothstep(.020+.018*vn(p*3.),.045,h))*win*smoothstep(60.,30.,dist); cov=max(cov,edge*.95);
    float lf=smoothstep(-.25,-.12,dot(-sl,S2)-.12*step(fm.r,.42)); vec3 fc2=cFoam*mix(vec3(.74,.83,.94),vec3(1.),lf*mix(1.,sh,.8)); c=mix(c,fc2,cov*.97);
    L=mix(L,c,wet);
  }
  if(dist>120.) L=mix(L,skyG(normalize(vec3(-V.x,.015,-V.z))),(1.-exp(-(dist-120.)*mix(1.4e-4,2.2e-4,wet)))*.85);
  o=vec4(enc(L),1.);
}`;

export class Ground {
  constructor({ site, water, sand, churn, foam, ripples, sky, glsl }) {
    const v = x => ({ value: x }); this.water = water; this.sand = sand;
    this.u = { ...sky.u, ...shared, ...water.shared, uBed: v(water.bed.texture), uSurf: v(null), uTraceF: v(null), uTraceD: v(null), uSandT: v(sand.out.texture), uSandN: v(sand.n), uSandDx: v(sand.dx), uSandO: sand.u.uO, uChurn: v(churn), uFoamT: v(foam),
      uR0: v(ripples.textures[0]), uR1: v(ripples.textures[1]), uR2: v(ripples.textures[2]), uCam: v(new THREE.Vector3()), uShadow: v(null), uPix: v(.001),
      uTorch: v(Array.from({ length: 6 }, () => new THREE.Vector4())), uTorchC: v(new THREE.Vector3(1, .42, .12)) };
    this.mesh = new THREE.Mesh(clipmap(), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG(glsl), uniforms: this.u }));
    this.mesh.frustumCulled = false; this.mesh.layers.set(1); this.mesh.renderOrder = 5;
  }
  sync(cam, light, h) {
    const u = this.u, w = this.water; u.uCam.value.copy(cam.position); u.uSurf.value = w.surfTex; u.uTraceF.value = w.foamTex; u.uTraceD.value = w.driftTex; u.uPix.value = 2 * Math.tan(cam.fov * Math.PI / 360) / h;
    if (light?.shadow?.map) { u.uShadow.value = light.shadow.map.texture; }
  }
}
