// Nearshore water: depth-averaged shallow-water equations on a GPU grid that scrolls with the walker.
// Second-order MUSCL reconstruction (minmod), hydrostatic reconstruction for a wetting/drying bed (Audusse et al. 2004),
// HLLC fluxes, Heun time stepping, Manning bed friction, and seepage into unsaturated sand.
import { THREE, Pass, PingPong, target } from './gpu.js';
import { SITE_GLSL } from './site.js';

export const WINDOW_GLSL = `
uniform vec2 uN; uniform float uDx; uniform vec2 uO; // grid size, cell size, integer world index of the window corner
vec2 cellWorld(vec2 frag){ vec2 i=floor(frag); return (uO+mod(i-uO,uN)+.5)*uDx; }
vec2 winUv(vec2 p){ return p/(uDx*uN); }
float winMask(vec2 p, float m){ vec2 l=p/uDx-uO; vec2 e=min(l,uN-l)*uDx; return smoothstep(0.,m,min(e.x,e.y)-2.*uDx); }
`;

const STEP = SITE_GLSL + WINDOW_GLSL + `
uniform sampler2D uS, uS0, uBed; uniform float uDt; uniform int uStage;
out vec4 o;
ivec2 N; ivec2 L; ivec2 O;
ivec2 wrapi(ivec2 a){ return ivec2(mod(vec2(a),uN)); }
vec4 S(int x,int y){ ivec2 l=clamp(L+ivec2(x,y),ivec2(0),N-1); return texelFetch(uS,wrapi(O+l),0); }
float mm(float a,float b){ return a*b<=0.?0.:(abs(a)<abs(b)?a:b); }
const float DRY=8e-4;
vec4 prim(vec4 s){ // -> eta, h, u, v
  float h=s.x; if(h<DRY) return vec4(h+s.w,h,0,0);
  float k=2.*h/(h*h+max(h*h,4e-4));
  return vec4(h+s.w,h,clamp(s.yz*k,-9.,9.));
}
struct Face{ float h,b,u,v; };
Face rec(vec4 a,vec4 c,vec4 b,float sgn){ // value of cell c at its +/- face
  float e=c.x+sgn*.5*mm(c.x-a.x,b.x-c.x), h=max(0.,c.y+sgn*.5*mm(c.y-a.y,b.y-c.y));
  Face f; f.h=h; f.b=e-h; f.u=c.z+sgn*.5*mm(c.z-a.z,b.z-c.z); f.v=c.w+sgn*.5*mm(c.w-a.w,b.w-c.w); return f;
}
// returns mass, normal momentum, transverse momentum, star pressure terms handled by caller
vec3 hllc(float hl,float ul,float vl,float hr,float ur,float vr){
  if(hl<1e-6&&hr<1e-6) return vec3(0);
  float cl=sqrt(G*hl),cr=sqrt(G*hr);
  float sl=hl<1e-6?ur-2.*cr:min(ul-cl,ur-cr), sr=hr<1e-6?ul+2.*cl:max(ul+cl,ur+cr);
  vec2 Fl=vec2(hl*ul,hl*ul*ul+.5*G*hl*hl), Fr=vec2(hr*ur,hr*ur*ur+.5*G*hr*hr), F;
  if(sl>=0.)F=Fl; else if(sr<=0.)F=Fr; else F=(sr*Fl-sl*Fr+sl*sr*vec2(hr-hl,hr*ur-hl*ul))/(sr-sl);
  return vec3(F, F.x*(F.x>0.?vl:vr));
}
// x-directed update for cell c with neighbours a2,a,c,b,b2 (z,w = normal, transverse velocity)
vec3 sweep(vec4 a2,vec4 a,vec4 c,vec4 b,vec4 b2){
  Face al=rec(a2,a,c,1.), cl=rec(a,c,b,-1.), cr=rec(a,c,b,1.), bl=rec(c,b,b2,-1.);
  float B0=max(al.b,cl.b), h0=max(0.,al.h+al.b-B0), h1=max(0.,cl.h+cl.b-B0);
  vec3 Fm=hllc(h0,al.u,al.v,h1,cl.u,cl.v); Fm.y+=.5*G*(cl.h*cl.h-h1*h1);
  float B1=max(cr.b,bl.b), h2=max(0.,cr.h+cr.b-B1), h3=max(0.,bl.h+bl.b-B1);
  vec3 Fp=hllc(h2,cr.u,cr.v,h3,bl.u,bl.v); Fp.y+=.5*G*(cr.h*cr.h-h2*h2);
  vec3 r=Fm-Fp; r.y+=.5*G*(cl.h+cr.h)*(cl.b-cr.b);
  return r/uDx;
}
void main(){
  N=ivec2(uN); O=ivec2(uO); vec2 fi=floor(gl_FragCoord.xy); L=ivec2(mod(fi-uO,uN));
  vec4 s=S(0,0); float B=s.w;
  vec4 bed=texelFetch(uBed,ivec2(fi),0); float d=bed.w;
  if(d>96.||d<-45.){ o=vec4(d>0.?max(0.,swell(cellWorld(gl_FragCoord.xy),d,uTime)-B):0.,0,0,B); if(d<0.)return; }
  if(d<=96.){
    vec4 c=prim(s), l=prim(S(-1,0)), r=prim(S(1,0)), l2=prim(S(-2,0)), r2=prim(S(2,0));
    vec4 dn=prim(S(0,-1)), up=prim(S(0,1)), d2=prim(S(0,-2)), u2=prim(S(0,2));
    vec3 X=sweep(l2,l,c,r,r2), Y=sweep(d2.xywz,dn.xywz,c.xywz,up.xywz,u2.xywz);
    vec3 U=s.xyz+uDt*(X+Y.xzy);
    if(uStage==1){ vec4 s0=texelFetch(uS0,ivec2(fi),0); U=.5*(s0.xyz+U); }
    float h=max(U.x,0.); vec2 q=U.yz;
    if(h<DRY) q=vec2(0); else {
      vec2 v=q*2.*h/(h*h+max(h*h,4e-4)); float sp=length(v);
      float n=mix(.024,.017,smoothstep(.05,.5,h));
      q=v*h/(1.+uDt*G*n*n*sp/pow(max(h,.004),4./3.));
    }
    if(d<0.) h=max(0.,h-uDt*6e-4*smoothstep(.2,1.2,B)); // seepage above the water table
    o=vec4(h,q,B);
  }
  // wave maker: relax to the incoming swell, moving shoreward at the long-wave speed
  float a=smoothstep(74.,92.,d);
  if(a>0.){
    float e=swell(cellWorld(gl_FragCoord.xy),d,uTime), h=max(0.,e-B);
    #define DD(x,y) texelFetch(uBed,wrapi(O+clamp(L+ivec2(x,y),ivec2(0),N-1)),0).w
    vec2 toShore=-normalize(vec2(DD(6,0)-DD(-6,0),DD(0,6)-DD(0,-6))+vec2(0,1e-4));
    vec2 u=toShore*e*sqrt(G/max(h,.5));
    o.xyz=mix(o.xyz,vec3(h,h*u),a*a*.35+step(92.,d)*.65);
  }
}`;

// static bed for the window: elevation, slopes, shoreline distance
const BED = SITE_GLSL + WINDOW_GLSL + `out vec4 o;
void main(){ vec2 p=cellWorld(gl_FragCoord.xy); float e=uDx; float d=siteDist(p).x;
  float b=bedOf(p,d), bx=bedOf(p+vec2(e,0),siteDist(p+vec2(e,0)).x)-bedOf(p-vec2(e,0),siteDist(p-vec2(e,0)).x), bz=bedOf(p+vec2(0,e),siteDist(p+vec2(0,e)).x)-bedOf(p-vec2(0,e),siteDist(p-vec2(0,e)).x);
  o=vec4(b,vec2(bx,bz)/(2.*e),d); }`;

// when the window scrolls, carry the old water over and seed freshly exposed cells from the nearest edge
const SCROLL = SITE_GLSL + WINDOW_GLSL + `uniform sampler2D uS,uBed; uniform vec2 uOld; uniform int uInit; out vec4 o;
void main(){ vec2 fi=floor(gl_FragCoord.xy); vec4 bed=texelFetch(uBed,ivec2(fi),0); vec2 p=cellWorld(gl_FragCoord.xy);
  if(uInit==1){ float e=swell(p,bed.w,uTime)*smoothstep(0.,60.,bed.w); float h=max(0.,e-bed.x);
    o=vec4(h,0,0,bed.x); return; }
  vec2 w=uO+mod(fi-uO,uN), l=w-uOld, c=clamp(l,vec2(2),uN-3.);
  vec4 s=texelFetch(uS,ivec2(mod(uOld+c,uN)),0);
  if(any(lessThan(l,vec2(0)))||any(greaterThanEqual(l,uN))){ float e=s.x>1e-3?s.x+s.w:-9.; float h=max(0.,e-bed.x); s=vec4(h,s.x>1e-3?s.yz*h/s.x:vec2(0),bed.x); }
  s.w=bed.x; o=s; }`;

// foam, turbulence/suspended sand, surface film and dampness; plus drifting pattern coordinates
const TRACE = SITE_GLSL + WINDOW_GLSL + `uniform sampler2D uS,uPrev,uF,uD,uBed; uniform float uDt; uniform int uInit;
layout(location=0) out vec4 oF; layout(location=1) out vec4 oD; layout(location=2) out vec4 oR;
vec4 s(ivec2 i,ivec2 k){ return texelFetch(uS,ivec2(mod(vec2(i+k),uN)),0); }
vec2 vel(vec4 a){ return a.x<2e-3?vec2(0):clamp(a.yz*2.*a.x/(a.x*a.x+max(a.x*a.x,1e-4)),-7.,7.); }
float eta(vec4 a){ return a.x+a.w; }
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy); vec2 p=cellWorld(gl_FragCoord.xy);
  vec4 c=s(i,ivec2(0)),r=s(i,ivec2(1,0)),l=s(i,ivec2(-1,0)),u=s(i,ivec2(0,1)),dn=s(i,ivec2(0,-1));
  vec4 ru=s(i,ivec2(1,1)),lu=s(i,ivec2(-1,1)),rd=s(i,ivec2(1,-1)),ld=s(i,ivec2(-1,-1));
  vec2 v=vel(c);
  float h=c.x, d=texelFetch(uBed,i,0).w;
  vec2 g=vec2(2.*(eta(r)-eta(l))+eta(ru)-eta(lu)+eta(rd)-eta(ld), 2.*(eta(u)-eta(dn))+eta(ru)-eta(rd)+eta(lu)-eta(ld))/(8.*uDx);
  float conv=-((vel(r).x-vel(l).x)+(vel(u).y-vel(dn).y))/(2.*uDx);
  vec2 q=p-v*uDt;
  vec4 F=texture(uF,winUv(q)), F0=texelFetch(uF,i,0);
  if(uInit==1){ F=vec4(0); F0=vec4(0,0,0,smoothstep(1.05,.75,c.w)); F.w=F0.w; }
  float wet=smoothstep(.0015,.006,h);
  // breaking: a bore front is a steep, strongly converging face
  float c0=sqrt(G*max(h,.02));
  float brk=smoothstep(.55,1.5,conv*sqrt(max(h,.03))/ .9)*smoothstep(.10,.28,length(g))*smoothstep(.012,.05,h);
  float swashFoam=smoothstep(.9,2.4,length(v))*smoothstep(.12,.03,h)*smoothstep(.004,.02,h);
  float foam=mix(F0.x,F.x,wet), turb=mix(F0.y,F.y,wet);
  float life=mix(3.2, mix(7.,4.6,smoothstep(.1,1.,h)), wet);
  foam=foam*exp(-uDt/life)+uDt*(brk*9.+swashFoam*.5);
  turb=turb*exp(-uDt/5.)+uDt*(brk*1.6+smoothstep(.7,2.,length(v))*smoothstep(.5,.05,h)*.9*wet);
  // film = the mirror sheen left by a retreating wave; it drains faster higher up the beach
  float film=max(F0.z*exp(-uDt/mix(16.,4.5,smoothstep(.05,.9,c.w))), smoothstep(.0008,.003,h));
  float table=smoothstep(.42,.12,c.w); film=max(film,table*.75);
  float damp=max(F0.w-uDt/420., smoothstep(.0008,.003,h));
  oF=vec4(clamp(foam,0.,1.6),clamp(turb,0.,1.),film,damp);
  // two drifting coordinate sets, reset out of phase, so foam lace stretches with the flow
  vec4 D=texture(uD,winUv(q)), D0=texelFetch(uD,i,0); if(uInit==1){D=vec4(0);D0=D;}
  D=mix(D0,D+v.xyxy*uDt,wet);
  const float P=5.; float a0=fract((uTime-uDt)/P),a1=fract(uTime/P); if(a1<a0)D.xy=vec2(0);
  float b0=fract((uTime-uDt)/P+.5),b1=fract(uTime/P+.5); if(b1<b0)D.zw=vec2(0);
  oD=D;
  oR=vec4(h,g,length(v));
}`;

export class ShallowWater {
  constructor(r, site, { nx = 640, nz = 544, dx = .3 } = {}) {
    this.r = r; this.nx = nx; this.nz = nz; this.dx = dx; this.site = site;
    this.dt = Math.min(1 / 60, dx * .4 / 7.2);
    const f = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.state = [target(nx, nz, f), target(nx, nz, f), target(nx, nz, f)];
    this.bed = target(nx, nz);
    this.trace = new PingPong(nx, nz, { count: 3 });
    const V2 = THREE.Vector2;
    this.O = { value: new V2() }; this.time = { value: 0 };
    const base = { uSite: { value: site.tex }, uTime: this.time, uN: { value: new V2(nx, nz) }, uDx: { value: dx }, uO: this.O };
    this.shared = base;
    this.pStep = new Pass(STEP, { ...base, uS: { value: null }, uS0: { value: null }, uBed: { value: this.bed.texture }, uDt: { value: this.dt }, uStage: { value: 0 } });
    this.pBed = new Pass(BED, base);
    this.pScroll = new Pass(SCROLL, { ...base, uS: { value: null }, uBed: { value: this.bed.texture }, uOld: { value: new V2() }, uInit: { value: 0 } });
    this.pTrace = new Pass(TRACE, { ...base, uS: { value: null }, uPrev: { value: null }, uF: { value: null }, uD: { value: null }, uBed: { value: this.bed.texture }, uDt: { value: .016 }, uInit: { value: 0 } });
    this.acc = 0; this.ready = false;
  }
  get foamTex() { return this.trace.read.textures[0]; }
  get driftTex() { return this.trace.read.textures[1]; }
  get surfTex() { return this.trace.read.textures[2]; }
  recenter(x, z) {
    const ox = Math.round(x / this.dx - this.nx / 2), oz = Math.round(z / this.dx - this.nz * .27);
    const o = this.O.value, dx = ox - o.x, dz = oz - o.y;
    if (this.ready && Math.abs(dx) < 24 && Math.abs(dz) < 24) return;
    const u = this.pScroll.uniforms; u.uOld.value.copy(o); o.set(ox, oz);
    this.pBed.render(this.r, this.bed);
    const init = !this.ready || Math.abs(dx) > this.nx * .8 || Math.abs(dz) > this.nz * .8;
    u.uInit.value = init ? 1 : 0; u.uS.value = this.state[0].texture;
    this.pScroll.render(this.r, this.state[1]);
    [this.state[0], this.state[1]] = [this.state[1], this.state[0]];
    if (init) { this.doTrace(0, 1); }
    this.ready = true; return init;
  }
  step() {
    const s = this.state, u = this.pStep.uniforms;
    u.uS.value = u.uS0.value = s[0].texture; u.uStage.value = 0; this.pStep.render(this.r, s[1]);
    this.time.value += this.dt;
    u.uS.value = s[1].texture; u.uS0.value = s[0].texture; u.uStage.value = 1; this.pStep.render(this.r, s[2]);
    this.state = [s[2], s[0], s[1]];
  }
  doTrace(dt, init = 0) {
    const u = this.pTrace.uniforms;
    u.uS.value = this.state[0].texture; u.uF.value = this.trace.read.textures[0]; u.uD.value = this.trace.read.textures[1];
    u.uDt.value = dt; u.uInit.value = init; this.pTrace.render(this.r, this.trace.write); this.trace.swap();
  }
  advance(dt, max = 4) {
    this.acc += dt; let n = 0;
    while (this.acc >= this.dt && n < max) { this.step(); this.acc -= this.dt; n++; }
    if (this.acc > this.dt * 4) this.acc = 0;
    if (n) this.doTrace(n * this.dt);
    return n;
  }
}
