// Painted sky: colours come from a hand-picked palette keyed to the real height of the sun; clouds are a drifting painted map.
import { THREE, Pass, target, NOISE } from './gpu.js';

const DOME = `
vec2 domeUv(vec3 d){ return vec2(atan(d.z,d.x)*.15915494+.5, sqrt(clamp(asin(clamp(d.y,-1.,1.))/1.5707963,0.,1.))); }`;

// Cloud map, made once. RG: which way the painted surface faces (sideways, up), B: high brush-stroke cloud, A: cover.
const CLOUDS = NOISE + `uniform float uSeed; uniform vec2 uTile; out vec4 o; const float PI=3.14159265;
float h1(float n){ return fract(sin(n*91.345+uSeed)*47453.5453); }
void main(){ float az=vUv.x*2.*PI, el=vUv.y*vUv.y*PI*.5; vec4 C=vec4(.5,.5,0.,0.);
  // ragged, hand-made edges: the lookup point wanders a little
  vec2 q=vec2(az*9.,el*22.); vec2 per=vec2(min(vUv.x,1.-vUv.x)*40.,0.); float seam=smoothstep(0.,1.,per.x);
  vec2 w=(vec2(fbm(q*1.3+3.),fbm(q*1.3+17.))-.47)*.06+(vec2(vnoise(q*7.),vnoise(q*7.+9.))-.5)*.010; w*=seam;
  for(int c=0;c<34;c++){ float f=float(c); bool bank=c<20; float ca=h1(f)*2.*PI, ce=bank?.012+.055*h1(f+.3):.17+.55*pow(h1(f+.3),1.4), S=bank?.10+.20*h1(f+.6):.09+.13*h1(f+.6); 
    vec2 p=vec2(az-ca,el-ce); p.x=mod(p.x+PI,2.*PI)-PI; p.x*=cos(el); if(abs(p.x)>S*2.4||p.y<-S*.35||p.y>S*1.7)continue; p+=w*(S/.2+.35);
    float flat_=smoothstep(-.10*S,.03*S,p.y); vec2 n=vec2(0); float best=-1.; float cov=0.;
    for(int i=0;i<15;i++){ float k=float(i)+f*17.; float u=h1(k+.11)*2.-1.; float r=S*mix(.24,.50,h1(k+.7))*(1.-.45*abs(u)); vec2 b=vec2(u*S*1.65,S*(.10+.62*h1(k+.4)*(1.-u*u)*(bank?1.35:.9))); vec2 e=(p-b)/r; float d=dot(e,e); if(d<1.){ float z=sqrt(1.-d)*r+(h1(k+.9))*.08*S-b.y*.35; if(z>best){ best=z; n=e; } cov=max(cov,smoothstep(1.,.90,d)); } }
    cov*=flat_; if(cov>0.){ C.a=mix(C.a,1.,cov); C.rg=mix(C.rg,clamp(vec2(n.x,n.y-.22+.55*p.y/S)*.5+.5,0.,1.),cov); } }
  vec2 s=vec2(cos(az),sin(az))/max(el,.10)*1.6; s=mat2(.9,.43,-.43,.9)*s; float warp=fbm(s*.9); float st=fbm(s*vec2(.55,2.6)+warp*vec2(1.2,2.6)); float big=fbm(s*.42+5.); C.b=smoothstep(.50,.78,st*.62+big*.52)*smoothstep(.10,.32,el);
  o=C; }`;

// palette rows: sun altitude in degrees, then colours
const K = [
  [-17, { zen: '#0c1538', mid: '#1b2a5e', hor: '#3a3f7c', sun: '#4a4a80', cl: '#3d4576', cs: '#1c2450', L: [.10, .12, .24], A: [.165, .20, .40], sea: '#12244f', shal: '#2b5480', foam: '#7f8cc0' }],
  [-9, { zen: '#141f4a', mid: '#2f3a7a', hor: '#6d5a95', sun: '#b0607c', cl: '#6f5c93', cs: '#2c2f63', L: [.20, .16, .30], A: [.215, .235, .43], sea: '#1b2f63', shal: '#3f6a92', foam: '#8f96c4' }],
  [-3.5, { zen: '#28407f', mid: '#6b62a6', hor: '#dd7f8e', sun: '#ff7c52', cl: '#ee8390', cs: '#5d4f8c', L: [.46, .30, .40], A: [.37, .35, .57], sea: '#284f86', shal: '#6396ad', foam: '#d2b3cf' }],
  [.6, { zen: '#35559f', mid: '#8a84bd', hor: '#f69c86', sun: '#ff9440', cl: '#ffab7e', cs: '#86699f', L: [1.10, .66, .42], A: [.44, .40, .61], sea: '#2c6496', shal: '#72b5b4', foam: '#ffe0cc' }],
  [5, { zen: '#3a72bb', mid: '#8fb2d8', hor: '#f9cd9e', sun: '#ffbd63', cl: '#ffd9a8', cs: '#a792bd', L: [1.20, .88, .58], A: [.49, .49, .68], sea: '#1f78a8', shal: '#74cbc0', foam: '#fff0da' }],
  [14, { zen: '#3180cc', mid: '#7fc0ea', hor: '#f4e6c6', sun: '#ffe6a6', cl: '#fff4da', cs: '#b7bcd8', L: [1.17, 1.02, .79], A: [.53, .57, .74], sea: '#1583b8', shal: '#6bd6c8', foam: '#fffaf0' }],
  [38, { zen: '#2a78d2', mid: '#64b6f0', hor: '#cdebf6', sun: '#f4f6e4', cl: '#fffdf6', cs: '#b2cfe8', L: [1.10, 1.06, .97], A: [.55, .65, .83], sea: '#0f84bf', shal: '#70e0d2', foam: '#ffffff' }],
];
const KEYS = Object.keys(K[0][1]), lin = v => { if (Array.isArray(v)) return new THREE.Vector3(...v); const c = new THREE.Color(v); return new THREE.Vector3(c.r, c.g, c.b); }, KV = K.map(([e, o]) => [e, Object.fromEntries(KEYS.map(k => [k, lin(o[k])]))]);

// uSunE: what sunlight adds on top of shade; cShade: light in the shade
export const SKY_GLSL = DOME + `
uniform sampler2D uCloud; uniform float uDrift,uCloudK; uniform vec3 uSun,uSunE,cShade,cZen,cMid,cHor,cSun,cCl,cCs,cSea,cShal,cFoam;
vec3 skyG(vec3 d){ float e=max(d.y,0.); float s=dot(normalize(d.xz+1e-6),normalize(uSun.xz)); vec3 c=mix(cHor,cMid,smoothstep(.0,.30,e)); c=mix(c,cZen,smoothstep(.16,.92,e)); 
  float g=max(dot(d,uSun),0.), low=1.-smoothstep(.10,.55,uSun.y); c=mix(c,cSun,(smoothstep(.1,1.,s)*exp(-e*5.5)*.78*low+pow(g,9.)*.34+pow(g,60.)*.38)); return c; }
vec3 skyL(vec3 d,float lod){ vec3 c=skyG(d); vec2 u=domeUv(d); u.x+=uDrift; vec4 t=textureLod(uCloud,u,lod); float s=dot(normalize(d.xz+1e-6),normalize(vec2(-uSun.z,uSun.x))), f=dot(normalize(d.xz+1e-6),normalize(uSun.xz));
  // light reaches each puff from the sun's side; edges glow when the sun is behind the cloud
  vec2 n=t.rg*2.-1.; vec2 l=normalize(vec2(-s*1.1,.35+uSun.y*1.4)); float k=dot(n,l); float a=smoothstep(-.10,.10,k)*.62+smoothstep(.34,.50,k)*.38; a=mix(a,max(a,smoothstep(.55,.95,length(n))),smoothstep(.6,1.,f)*.8);
  vec3 cl=mix(cCs,cCl,a); cl=mix(cl,skyG(vec3(d.x,.03,d.z)),.42*exp(-max(d.y,0.)*9.)); c=mix(c,mix(cCl,cMid,.25),t.b*.50*uCloudK); return mix(c,cl,t.a*.94*uCloudK); }`;

// under the surface: the colour of the water in every direction, the light net on the bottom, and what distance does to colour
export const SEA_GLSL = `
uniform float uDeep,uTopY;
float wh_(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float wn_(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh_(i),wh_(i+vec2(1,0)),f.x),mix(wh_(i+vec2(0,1)),wh_(i+vec2(1,1)),f.x),f.y); }
float net_(vec2 p,float t){ vec2 q=p*.80+vec2(wn_(p*.7+t*.30),wn_(p*.7+7.-t*.26))*1.3; float a=1.-abs(wn_(q+vec2(t*.20,0.))*2.-1.),b=1.-abs(wn_(q*1.27+vec2(5.,-t*.24))*2.-1.); return smoothstep(.80,.88,min(a,b)+.10*max(a,b)); }
vec3 seaG(vec3 d){ float lum=dot(cShade+uSunE*.8,vec3(.33)); vec3 h=mix(cSea,cShal,.46)*vec3(.55,.98,1.05), up=mix(cShal,vec3(1.),.30)*(.62+.38*lum), dn=mix(cSea,cShal,.12)*vec3(.30,.66,.80); vec3 c=d.y>0.?mix(h,up,smoothstep(.02,.95,d.y)):mix(h,dn,smoothstep(.0,.85,-d.y));
  float g=max(dot(d,normalize(vec3(uSun.x*.6,max(uSun.y,.25)+.45,uSun.z*.6))),0.); return c+uSunE*vec3(.35,.8,.75)*(pow(g,7.)*.16+pow(g,40.)*.20); }
vec3 sunk(vec3 c,vec3 P,vec3 E,vec3 N,float sh,float t){ vec3 r=P-E; float D=length(r), dep=max(uTopY-P.y,0.); c+=c*uSunE*net_(P.xz+P.y*vec2(.35,.22),t)*smoothstep(.05,.65,N.y)*sh*1.05*exp(-dep*.07); c*=exp(-vec3(.050,.010,.006)*(dep*.6+D*.55))*1.06; return mix(seaG(r/D),c,exp(-pow(D*.032,1.7))); }`;

// ---- astronomy: where the sun really is over Honolulu
const rad = Math.PI / 180;
export function solar(day, hoursUTC, lat = 21.2763, lon = -157.8272) {
  const n = day - 1 + (hoursUTC - 12) / 24, g = 2 * Math.PI / 365.24 * n;
  const eot = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const ha = ((hoursUTC * 60 + eot + 4 * lon) / 4 - 180) * rad, la = lat * rad;
  const sinE = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha), el = Math.asin(sinE);
  const az = Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(ha));
  const D = el / rad, refr = D > -2 ? .0167 / Math.tan((D + 7.31 / (D + 4.4)) * rad) : 0; // apparent altitude
  return { el: el + Math.max(0, refr) * rad, az: (az + 2 * Math.PI) % (2 * Math.PI) };
}
export function sunsetUTC(day) { let a = 26, b = 31; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; solar(day, m).el > -.266 * rad ? a = m : b = m; } return (a + b) / 2; }
export const BX = 110 * rad;
export const dirFrom = (az, el, v = new THREE.Vector3()) => v.set(Math.cos(az - BX) * Math.cos(el), Math.sin(el), Math.sin(az - BX) * Math.cos(el));


export class Sky {
  constructor(r, { w = 2048, h = 512 } = {}) {
    const t = this.map = target(w, h, { type: THREE.UnsignedByteType, wrapT: THREE.ClampToEdgeWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 });
    new Pass(CLOUDS, { uSeed: { value: 4.7 }, uTile: { value: new THREE.Vector2() } }).render(r, t);
    this.sun = new THREE.Vector3(1, .1, 0); this.c = Object.fromEntries(KEYS.map(k => [k, new THREE.Vector3()])); this.sunE = new THREE.Vector3(); this.el = .3; const c = this.c, v = value => ({ value });
    this.u = { uCloud: v(t.texture), uDrift: v(0), uCloudK: v(1), uSun: v(this.sun), uSunE: v(this.sunE), cShade: v(c.A), cZen: v(c.zen), cMid: v(c.mid), cHor: v(c.hor), cSun: v(c.sun), cCl: v(c.cl), cCs: v(c.cs), cSea: v(c.sea), cShal: v(c.shal), cFoam: v(c.foam) };
  }
  setSun(az, el) {
    dirFrom(az, el, this.sun); this.el = el; this.az = az; const e = el / rad; let i = 0; while (i < KV.length - 2 && e > KV[i + 1][0]) i++;
    let f = Math.min(1, Math.max(0, (e - KV[i][0]) / (KV[i + 1][0] - KV[i][0]))); f = f * f * (3 - 2 * f) * .4 + f * .6; for (const k of KEYS) this.c[k].lerpVectors(KV[i][1][k], KV[i + 1][1][k], f);
    this.up = Math.min(1, Math.max(0, (e + .8) / 1.6)); this.sunE.copy(this.c.L).sub(this.c.A).max(new THREE.Vector3()).multiplyScalar(this.up);
  }
}
