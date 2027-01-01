// Material plumbing: every prop shares cascaded shadows, haze, tone-aware output and (optionally) scanned surface detail.
import { THREE } from './gpu.js';
import { SKY_GLSL, SEA_GLSL } from './sky.js';
import { shared } from './render.js';
export const lib = { sky: null, glsl: '' };
// Cel lighting: one crisp step between sun and shade, a brighter band where the sun is square on, a warm rim against the light.
const LIGHTS = `
  { vec3 N_=normalize(inverseTransformDirection(normal,viewMatrix)), V_=normalize(cameraPosition-vW); gN_=N_;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
    gSh=receiveShadow?sunShadow(directionalShadowMap[0],vW,normalize(vNw),uSun,uShBias):1.;
    #endif
    float nl_=dot(N_,uSun); 
    #ifdef SOFT
    float k_=smoothstep(-.35,.55,nl_);
    #else
    float k_=smoothstep(.0,.07,nl_)*.88+smoothstep(.50,.58,nl_)*.12;
    #endif
    gLit=k_*gSh; vec3 a_=diffuseColor.rgb;
    #ifndef RAW
    a_=paint(a_);
    #endif
    gAlb=a_; float up_=.90+.13*N_.y; vec3 c_=a_*(cShade*up_+uSunE*gLit);
    if(uRoomK>0.){ vec2 d_=vW.xz-uRoom.xy; d_=vec2(d_.x*uRoom.w-d_.y*uRoom.z,d_.x*uRoom.z+d_.y*uRoom.w); float in_=smoothstep(6.25,6.05,abs(d_.x))*smoothstep(.35,-1.4,d_.y)*smoothstep(-8.8,-8.6,d_.y)*step(2.80,vW.y)*step(vW.y,6.25); c_=mix(c_,a_*(vec3(1.02,.93,.80)*(.72+.26*smoothstep(-.1,.0,dot(N_,normalize(vec3(.25,1.,.3))))+.0)+uSunE*gLit*.25),in_*uRoomK); }
    for(int i=0;i<2;i++)if(uFire[i].w>.01){ vec3 f_=uFire[i].xyz-vW; float d_=length(f_), q_=dot(N_,f_/d_); c_+=a_*vec3(1.,.60,.28)*uFire[i].w*(smoothstep(13.,2.,d_)*.55+smoothstep(6.,4.6,d_)*.18)*(.30+.45*smoothstep(-.25,-.05,q_)+.35*smoothstep(.35,.45,q_)); } // firelight
    #ifdef RIM
    float r_=1.-max(dot(N_,V_),0.); float b_=smoothstep(.1,.9,dot(-V_,normalize(uSun))*.5+.5); c_+=(uSunE*.55*b_+cShade*.18)*smoothstep(.62,.72,r_*(.75+.35*b_))*(a_*.6+.25)*mix(.35,1.,gSh);
    #endif
    reflectedLight.directDiffuse=c_; }`;
export const PAINT = `vec3 paint(vec3 c){ c=pow(max(c,0.),vec3(.74))*.98; float l=dot(c,vec3(.3,.59,.11)); return max(mix(vec3(l),c,1.22),0.); }`;
// vM = (layer, metres per tile). Projection axis is picked from the object-space normal, so nothing needs hand-made UVs.
// The scanned colour is read heavily blurred, which leaves only broad brush-like variation.
const SCAN_F = `
  #ifdef SCAN
  int sL=int(floor(vM.x+.5)); if(sL>=0){ vec3 q=vPl/vM.y, a=abs(normalize(vNl)); vec3 dx=dFdx(q),dy=dFdy(q); vec2 u,gx,gy;
    #ifdef SCAN_UV
    u=vSu/vM.y; gx=dFdx(u); gy=dFdy(u);
    #else
    if(a.y>a.x&&a.y>a.z){ u=q.xz; gx=dx.xz; gy=dy.xz; } else if(a.x>a.z){ u=q.zy; gx=dx.zy; gy=dy.zy; } else { u=q.xy; gx=dx.xy; gy=dy.xy; }
    #endif
    float lod=max(sL>=3&&sL!=8&&sL!=10?.8:2.2,.5*log2(max(dot(gx,gx),dot(gy,gy)))+7.); vec3 t=textureLod(uAlb,vec3(u,float(sL)),lod).rgb/.36; float l=dot(t,vec3(.3,.59,.11)); float p=floor(l*7.+.5)/7.; t*=mix(1.,p/max(l,.05),.75); t=mix(vec3(l),t,.5); diffuseColor.rgb*=mix(vec3(1),t,min(vK.x,1.)*.62); }
  #endif`;
let uid = 0;
export function air(m, extra) {
  const id = extra ? 'x' + uid++ : 'air';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, lib.sky, shared, { uShBias: { value: m.userData.shBias ?? .02 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vW,vNw; uniform float uT,uPixA;
      #ifdef SCAN
      attribute vec2 mt; attribute vec3 mk; varying vec2 vM; varying vec3 vPl,vNl,vK;
      #ifdef SCAN_UV
      attribute vec2 su; varying vec2 vSu;
      #endif
      #endif`).replace('#include <project_vertex>', `vec4 wp_=vec4(transformed,1.); vec3 wn_=objectNormal;
      #ifdef USE_INSTANCING
      wp_=instanceMatrix*wp_; wn_=mat3(instanceMatrix)*wn_;
      #endif
      vW=(modelMatrix*wp_).xyz; vNw=mat3(modelMatrix)*wn_;
      #ifdef SCAN
      vM=mt; vK=mk; vPl=position; vNl=normal;
      #ifdef USE_INSTANCING
      vPl*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      #endif
      #ifdef SCAN_UV
      vSu=su;
      #endif
      #endif
      #include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW,vNw; uniform float uNight,uT,uShBias; 
      #ifdef SCAN
      uniform highp sampler2DArray uAlb; varying vec2 vM; varying vec3 vPl,vNl,vK;
      #ifdef SCAN_UV
      varying vec2 vSu;
      #endif
      #endif
      float gSh=1.,gLit=0.; vec3 gN_=vec3(0,1,0),gAlb=vec3(0); uniform vec4 uRoom,uFire[2]; uniform float uRoomK; uniform float uGlow,uSeaY; uniform mat4 uPM; ` + SKY_GLSL + SEA_GLSL + PAINT + lib.glsl).replace('#include <color_fragment>', '#include <color_fragment>' + SCAN_F).replace('#include <lights_fragment_begin>', LIGHTS).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','').replace('#include <aomap_fragment>','')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
      #ifdef SEA // the part of a swimmer below the surface shows through it, tinted by the water in between
      gl_FragDepth=gl_FragCoord.z; { float wl=abs(vW.y-uSeaY-.006*sin(vW.x*31.+uT*3.)*sin(vW.z*27.-uT*2.)); if(vW.y<uSeaY&&cameraPosition.y>uSeaY){ vec3 r_=vW-cameraPosition; float L_=length(r_),k_=(uSeaY-cameraPosition.y)/r_.y,w_=L_*(1.-k_); vec3 wc_=mix(cShal,cSea,smoothstep(.4,2.6,w_)); gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.86,1.,1.),wc_,1.-exp(-(.16+w_*.62))); gl_FragColor.rgb*=1.+.05*sin(vW.x*17.+vW.z*9.+uT*2.6); float t_=k_-.09/L_+(1.-k_)*.05; vec4 c_=uPM*viewMatrix*vec4(cameraPosition+r_*t_,1.); gl_FragDepth=c_.z/c_.w*.5+.5; } gl_FragColor.rgb=mix(gl_FragColor.rgb,cFoam,smoothstep(.016,.011,wl)*.8); }
      #endif
      if(uDeep>.5) gl_FragColor.rgb=enc(sunk(gl_FragColor.rgb,vW,cameraPosition,gN_,gSh,uT)); else { vec3 e_=vW-cameraPosition; float D_=length(e_); if(D_>40.) gl_FragColor.rgb=mix(gl_FragColor.rgb,skyG(normalize(vec3(e_.x,.03*length(e_.xz),e_.z))),(1.-exp(-(D_-40.)*1.7e-4))*.92); gl_FragColor.rgb=enc(gl_FragColor.rgb); }`);
    extra?.(s);
  };
  m.customProgramCacheKey = () => id; return m;
}
export const std = (c, rough = .8, o = {}, extra) => { const { defines, ...p } = o, m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, ...p }); if (defines) m.defines = { ...m.defines, ...defines }; return air(m, extra); };
export const scan = (o = {}, extra) => std(0xffffff, .85, { vertexColors: true, defines: { SCAN: 1 }, ...o }, extra);
export const NOI = `float hv(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float nv(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hv(i),hv(i+vec2(1,0)),f.x),mix(hv(i+vec2(0,1)),hv(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return nv(p)*.5+nv(p*2.1+3.)*.27+nv(p*4.3+7.)*.15+nv(p*9.1)*.08; }`;

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Geometry accumulator. mat(layer, metres, tint, bump, rough) sets the surface for whatever is added next.
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = []; this.k = []; this.L = [-1, 1]; this.K = [1, 1, 1]; }
  mat(l, s = 2, tint = 1, bump = 1, rough = 1) { this.L = [l, s]; this.K = [tint, bump, rough]; return this; }
  v(x, y, z, nx, ny, nz, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c.r, c.g, c.b); this.m.push(...this.L); this.k.push(...this.K); return this.p.length / 3 - 1; }
  add(g, m, col) { const b = this.p.length / 3, q = g.clone(); if (!q.attributes.normal) q.computeVertexNormals(); if (m) q.applyMatrix4(m); const c = col?.isColor ? col : new THREE.Color(col ?? 0xffffff), P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), c); if (q.index) for (const k of q.index.array) this.i.push(b + k); else for (let k = 0; k < P.count; k++) this.i.push(b + k); return this; }
  box(w, h, d, x, y, z, col, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)), col); }
  rod(a, b, r, col, seg = 8, r2 = r) { const d = b.clone().sub(a), L = d.length(); return this.add(new THREE.CylinderGeometry(r2, r, L, seg), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), col); }
  lathe(pts, x, y, z, col, seg = 12) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), new THREE.Matrix4().makeTranslation(x, y, z), col); }
  quad(A, B, C, D, n, c) { const a = this.v(A.x, A.y, A.z, n.x, n.y, n.z, c); this.v(B.x, B.y, B.z, n.x, n.y, n.z, c); this.v(C.x, C.y, C.z, n.x, n.y, n.z, c); this.v(D.x, D.y, D.z, n.x, n.y, n.z, c); this.i.push(a, a + 1, a + 2, a, a + 2, a + 3); return this; }
  build() { const g = new THREE.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); F('mt', this.m, 2); F('mk', this.k, 3); g.setIndex(this.i); return g; } }

// Scanned plants and furniture baked by tools/bl_bake.py
export async function props() {
  const D = await (await fetch('data/props.json')).json(), bin = (s, T) => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new T(b.buffer); }, G = {}, T = {};
  const names = new Set(Object.values(D).map(d => d.tex).filter(Boolean)); names.add('leaf');
  await Promise.all([...names].map(async n => { const b = await (await fetch(`tex/${n}_a.jpg`)).blob(), im = await createImageBitmap(b, { resizeWidth: 96, resizeHeight: 96, resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(im, 0, 0); const a = new THREE.CanvasTexture(c); a.colorSpace = THREE.SRGBColorSpace; a.flipY = false; a.wrapS = a.wrapT = 1000; T[n] = [a]; })); // small on purpose: broad colour, no photographic grain
  for (const k in D) { const d = D[k]; if (k === 'ban_leaves') { G.leaves = bin(d.p, Float32Array); continue; } const q = bin(d.p, Uint16Array), P = new Float32Array(d.n * 3); for (let i = 0; i < d.n; i++) for (let c = 0; c < 3; c++) P[i * 3 + c] = q[i * 4 + c] / 65535 * d.s + d.lo[c];
    const n4 = bin(d.nn, Int8Array), n3 = new Float32Array(d.n * 3); for (let i = 0; i < d.n; i++) for (let c = 0; c < 3; c++) n3[i * 3 + c] = n4[i * 4 + c] / 127; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n3, 3)); g.setAttribute('uv', new THREE.BufferAttribute(bin(d.uv, Uint16Array), 2, true)); g.setIndex(new THREE.BufferAttribute(bin(d.i, d.big ? Uint32Array : Uint16Array), 1)); G[k] = g; g.userData.tex = d.tex; }
  // glow: how much sunlight leaks through (leaves), bump map carries roughness in blue
  const mat = (n, glow = 0, o = {}, vx) => std(0xffffff, .7, { map: T[n][0], side: glow ? THREE.DoubleSide : THREE.FrontSide, ...o }, s => {
    if (glow) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 Nw=inverseTransformDirection(normal,viewMatrix); float tr=max(dot(-Nw,uSun),0.)*.8+.12; outgoingLight+=uSunE*gSh*tr*gAlb*vec3(1.0,1.1,.55)*${glow.toFixed(2)}*.8; }\n#include <opaque_fragment>`); vx?.(s); });
  return { G, T, mat };
}
