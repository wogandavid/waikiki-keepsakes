// Sand: a granular heightfield around the walker (about 1-2 cm cells).
//  - Feet displace sand: volume pushed out of the print goes into a rim and a toe-off mound.
//  - Slopes steeper than the angle of repose avalanche; the angle depends on moisture (dry ~33 deg, damp sand stands nearly
//    vertical through capillary cohesion, saturated sand liquefies and slumps).
//  - Moving water erodes and smooths relief in proportion to bed shear.
import { THREE, Pass, PingPong, target, NOISE } from './gpu.js';

const FOOT = `
float ell(vec2 p,vec2 c,vec2 r){ return (length((p-c)/r)-1.)*min(r.x,r.y); }
float sm(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// distance to a bare right foot pointing +y, metres; q.y = local relative depth
vec2 foot(vec2 p){
  float heel=ell(p,vec2(.004,-.088),vec2(.029,.037)), ball=ell(p,vec2(-.004,.050),vec2(.044,.036)), out_=ell(p,vec2(.020,-.02),vec2(.0185,.062));
  float d=sm(sm(heel,out_,.022),ball,.026);
  float dep=mix(mix(1.,.62,smoothstep(.035,.0,abs(p.y+.012))),1.,0.);
  float t=ell(p,vec2(-.030,.104),vec2(.0145,.0185)); t=min(t,ell(p,vec2(-.004,.111),vec2(.0092,.0125))); t=min(t,ell(p,vec2(.014,.106),vec2(.0084,.0112))); t=min(t,ell(p,vec2(.029,.097),vec2(.0078,.0100))); t=min(t,ell(p,vec2(.0415,.084),vec2(.0074,.0090)));
  if(t<d)dep=.82; return vec2(min(d,t),dep); }
// signed height change for one print of depth D
float print(vec2 p,float D,float side){ p.x*=side; vec2 f=foot(p); float w=.004+.10*D;
  float in_=smoothstep(w,-w*1.4,f.x); float rim=exp(-pow((f.x-w*1.6)/(.008+.16*D),2.))*step(0.,f.x+w)*(1.-in_);
  float toe=smoothstep(.02,.10,p.y)*.55+smoothstep(-.03,-.12,p.y)*.30+.42;
  return -D*f.y*in_*(1.-.12*smoothstep(-.03,.06,p.y))+D*.42*rim*toe; }
`;
const STAMPS = 12;
const UPDATE = NOISE + FOOT + `
uniform sampler2D uS,uF,uR; uniform vec2 uO,uOld,uWN; uniform float uN,uDx,uDt,uWdx,uTile; uniform int uCount; uniform vec4 uA[${STAMPS}],uB[${STAMPS}];
out vec4 o;
vec4 at(vec2 w){ vec2 l=w-uOld; if(uTile<.5&&(any(lessThan(l,vec2(0)))||any(greaterThanEqual(l,vec2(uN)))))return vec4(0); return texelFetch(uS,ivec2(mod(w,uN)),0); }
void main(){
  vec2 fi=floor(gl_FragCoord.xy), w=uO+mod(fi-uO,uN), p=(w+.5)*uDx;
  vec4 c=at(w); float film=0.,damp=0.,h=0.,sp=0.;
  if(uTile<.5){ vec2 wu=p/(uWdx*uWN); vec4 F=texture(uF,wu),R=texture(uR,wu); film=F.z;damp=F.w;h=R.x;sp=R.w; }
  // avalanching toward the angle of repose
  float rep=mix(mix(.64,2.6,smoothstep(.15,.6,damp)),.34,smoothstep(.55,.95,film)*smoothstep(.0,.004,h+.002)); float lim=rep*uDx, flux=0.;
  for(int k=0;k<8;k++){ vec2 e=vec2(k<3?-1:k<6?1:0, k==0||k==3||k==6?-1:k==1||k==4||k==7?1:0); if(k==6)e=vec2(0,-1); if(k==7)e=vec2(0,1); if(k==2)e=vec2(-1,0); if(k==5)e=vec2(1,0);
    float L=length(e), dh=at(w+e).x-c.x; float ex=max(0.,abs(dh)-lim*L); flux+=sign(dh)*ex*.11/L; }
  c.x+=flux; c.y=max(0.,c.y-abs(flux)*0.);
  // erosion by swash: excess bed shear over the threshold of motion (Shields)
  if(h>.0025){ float shear=max(0.,sp*sp-.02); float k=uDt*(.25+min(shear*2.4,5.)); float av=(at(w+vec2(1,0)).x+at(w-vec2(1,0)).x+at(w+vec2(0,1)).x+at(w-vec2(0,1)).x)*.25;
    c.x=mix(c.x,av,min(.8,k*2.))*exp(-k*.55); c.y*=exp(-k*2.); }
  c.y*=exp(-uDt/45.); // the pale "dried" halo around a fresh step fades as pore water returns
  for(int i=0;i<uCount;i++){ vec2 q=p-uA[i].xy; if(uTile>.5){ float T=uN*uDx; q-=T*floor(q/T+.5); }
    float r=length(q); if(uB[i].w>.5){ // a fingertip dragged through the sand
      vec2 ab=uB[i].xy-uA[i].xy; float t=clamp(dot(p-uA[i].xy,ab)/max(dot(ab,ab),1e-6),0.,1.); float dd=length(p-uA[i].xy-ab*t),D=uA[i].w,W=uB[i].z>0.?uB[i].z:.017;
      float cut=-D*(1.-smoothstep(W*.15,W,dd)); float rim=D*.34*exp(-pow((dd-W*1.35)/(W*.55),2.)); if(dd<W)c.x=min(c.x,cut); else if(c.x>-D*.25)c.x=max(c.x,rim); c.y=max(c.y,(1.-smoothstep(W,W*2.,dd))*.5); continue; }
    if(r>.32)continue; float a=uA[i].z,cs=cos(a),sn=sin(a); vec2 f=vec2(cs*q.x-sn*q.y, sn*q.x+cs*q.y); f+=(vec2(vnoise(p*70.),vnoise(p*70.+9.))-.5)*.10*min(uA[i].w,.05);
      float D=uA[i].w,z=print(f/uB[i].y,D,uB[i].x); float m=smoothstep(.004,-.004,foot(f/uB[i].y*vec2(uB[i].x,1)).x);
      c.x=mix(c.x,c.x*.25,m)+z*uB[i].z; c.y=max(c.y,smoothstep(.055,.005,foot(f/uB[i].y*vec2(uB[i].x,1)).x)*uB[i].z); }
  if(uDt<0.){ // a day of bare feet: overlapping slumped prints, each half-erasing what was there
    float T=uN*uDx,z=0.; for(int i=0;i<420;i++){ vec2 h=hash22(vec2(float(i)*1.7,4.3)),g=hash22(vec2(float(i)*2.9,8.1)); vec2 q=p-h*T; q-=T*floor(q/T+.5); bool big=i%7==0; if(dot(q,q)>(big?.64:.22))continue; float a=g.x*6.2831853; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q+=(vec2(vnoise(p*17.+h.x*9.),vnoise(p*17.+h.y*9.+5.))-.5)*.05; float sc=(.80+.65*g.y)*(big?2.1:1.); float r=length(q/vec2(.095,.150)/sc); float D=(big?.040:.046)*(.45+.8*fract(g.y*7.3)); float in_=smoothstep(1.15,.10,r);
      z=mix(z,z*(big?.85:.40),smoothstep(1.1,.6,r)); z+=-D*in_+D*.55*exp(-pow((r-1.20)/.30,2.))*(.6+.5*q.y/.150); } z+=(vnoise(p*vec2(23.))-.5)*.006; c.x=z; }
  c.x=clamp(c.x,-.16,.14); o=vec4(c.x,c.y,0,0); }`;

const DERIV = `uniform sampler2D uS; uniform float uN,uDx; out vec4 o; float H(ivec2 i){ return texelFetch(uS,ivec2(mod(vec2(i),uN)),0).x; }
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(uS,i,0); float l=H(i-ivec2(1,0)),r=H(i+ivec2(1,0)),d=H(i-ivec2(0,1)),u=H(i+ivec2(0,1)); 
  float m=0.; for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)m+=H(i+ivec2(a,b)*4); o=vec4(c.x,vec2(r-l,u-d)/(2.*uDx),EXTRA); }`;

export class SandSim {
  constructor(r, { n = 1024, dx = .02, tile = false } = {}) {
    this.r = r; this.n = n; this.dx = dx; this.s = new PingPong(n, n, { minFilter: 1003, magFilter: 1003 });
    this.out = target(n, n, tile ? { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8 } : {});
    const V2 = THREE.Vector2; this.A = Array.from({ length: STAMPS }, () => new THREE.Vector4()); this.B = this.A.map(v => v.clone()); this.queue = []; this.log = [];
    this.u = { uS: { value: null }, uF: { value: null }, uR: { value: null }, uO: { value: new V2() }, uOld: { value: new V2() }, uWN: { value: new V2(1, 1) }, uWdx: { value: 1 }, uN: { value: n }, uDx: { value: dx }, uDt: { value: 0 }, uTile: { value: tile ? 1 : 0 }, uCount: { value: 0 }, uA: { value: this.A }, uB: { value: this.B } };
    this.p = new Pass(UPDATE, this.u);
    this.pd = new Pass(DERIV, { uS: { value: null }, uN: this.u.uN, uDx: this.u.uDx }, { EXTRA: tile ? '(c.x-m/9.)*40.+.5' : 'c.y' });
    for (const t of [this.s.a, this.s.b]) { r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); } r.setRenderTarget(null);
  }
  foot(x, z, heading, depth, side, scale = 1, w = 1, keep = true) { const e = [x, z, heading, depth, side, scale, w, 0]; this.queue.push(e); if (keep) { this.log.push(e); if (this.log.length > 900) this.log.shift(); } }
  stroke(x0, z0, x1, z1, depth, w = 0) { this.queue.push([x0, z0, 0, depth, x1, z1, w, 1]); }
  recenter(x, z) {
    const q = 32, ox = Math.round((x / this.dx - this.n / 2) / q) * q, oz = Math.round((z / this.dx - this.n / 2) / q) * q, o = this.u.uO.value;
    if (ox === o.x && oz === o.y) return;
    // re-press remembered prints that come back into range
    const ins = (e, a, b) => { const i = e[0] / this.dx - a, j = e[1] / this.dx - b; return i > 14 && j > 14 && i < this.n - 14 && j < this.n - 14; };
    for (const e of this.log) if (ins(e, ox, oz) && !ins(e, o.x, o.y) && !e.gone) this.queue.push([...e.slice(0, 6), .7, 0]);
    o.set(ox, oz);
  }
  pass(dt) {
    const u = this.u, k = Math.min(STAMPS, this.queue.length);
    for (let i = 0; i < k; i++) { const e = this.queue.shift(); this.A[i].set(e[0], e[1], e[2], e[3]); this.B[i].set(e[4], e[5], e[6], e[7]); }
    u.uCount.value = k; u.uDt.value = dt; u.uS.value = this.s.read.texture; this.p.render(this.r, this.s.write); this.s.swap(); u.uOld.value.copy(u.uO.value);
  }
  update(dt, water, iters = 2) {
    const u = this.u; u.uF.value = water.foamTex; u.uR.value = water.surfTex; u.uWN.value.set(water.nx, water.nz); u.uWdx.value = water.dx;
    for (let i = 0; i < iters; i++) this.pass(dt / iters);
    this.pd.uniforms.uS.value = this.s.read.texture; this.pd.render(this.r, this.out);
  }
}

// Tileable patch of beach already walked over by a day of visitors, made with the same granular simulation.
export function churnTile(r, n = 1024, size = 5.12) {
  const s = new SandSim(r, { n, dx: size / n, tile: true }); let a = 7; const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  s.pass(-1);
  for (let b = 0; b < 12; b++) { const age = b / 12;
    for (let i = 0; i < 7; i++) { const x = R() * size, z = R() * size, h = R() * 6.283, sc = .82 + R() * .4, d = .016 + R() * .03;
      s.foot(x, z, h, d, 1, sc, .55 + .45 * age, false); const st = .62 * sc; s.foot(x + Math.sin(h) * st + Math.cos(h) * .16, z + Math.cos(h) * st - Math.sin(h) * .16, h, d, -1, sc, .55 + .45 * age, false); }
    while (s.queue.length) s.pass(0); const it = b < 9 ? 16 : 6; for (let i = 0; i < it; i++) s.pass(0); }
  s.pd.uniforms.uS.value = s.s.read.texture; s.pd.render(r, s.out); s.s.a.dispose(); s.s.b.dispose(); return s.out.texture;
}

const mip = { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, type: THREE.UnsignedByteType };
// Calcareous Waikiki sand: cream, white and honey shell grains with a few dark basalt specks. RGB albedo, A height.
export function grainTile(r, n = 1024) {
  const t = target(n, n, mip); new Pass(NOISE + `out vec4 o; const float C=150.;
  void main(){ vec3 col=vec3(.62,.52,.40)*.55; float ht=0.; for(int L=0;L<3;L++){ float f=C*(L==0?1.:L==1?1.45:2.1); vec2 q=vUv*f,i=floor(q); 
     for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ vec2 g=i+vec2(a,b),m=mod(g,f)+float(L)*37.; vec2 c=g+.5+(hash22(m)-.5)*.9; vec3 k=hash32(m+91.); float an=k.x*6.28; vec2 e=q-c; e=mat2(cos(an),-sin(an),sin(an),cos(an))*e; float R=mix(.36,.62,k.y); float D=length(e*vec2(1.,mix(1.,1.5,k.z)))/R; 
       if(D<1.){ float z=sqrt(1.-D*D)*R/(L==0?1.:L==1?1.45:2.1)+(k.z-.5)*.35; if(z>ht){ ht=z; float s=hash12(m+17.); vec3 g0=s<.42?vec3(.80,.70,.55):s<.66?vec3(.90,.84,.73):s<.84?vec3(.74,.58,.41):s<.93?vec3(.66,.45,.32):s<.975?vec3(.96,.93,.88):vec3(.20,.18,.17); col=g0*(.72+.38*k.y); } } } }
   o=vec4(sqrt(clamp(col*(.62+.5*ht),0.,1.)),clamp(ht,0.,1.)); }`).render(r, t); return t.texture; }
// Foam: R lace (bubble-wall network with holes), G fine bubbles, B soft break-up
export function foamTile(r, n = 1024) {
  const t = target(n, n, mip); new Pass(NOISE + `out vec4 o;
  vec2 wo(vec2 p,float n){ p*=n; vec2 i=floor(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 g=i+vec2(x,y); vec2 c=g+hash22(mod(g,n)+n); float d=length(c-p); if(d<a){b=a;a=d;}else b=min(b,d); } return vec2(a,b); }
  float tn(vec2 p,float n){ p*=n; vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
   #define H(a,b) hash12(mod(i+vec2(a,b),n)+n*3.)
   return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y); }
  void main(){ vec2 u=vUv; vec2 w=vec2(tn(u,6.)+.5*tn(u,13.),tn(u+.37,6.)+.5*tn(u+.37,13.))-.75; vec2 q=u+w*.055;
   vec2 a=wo(q,7.),b=wo(q+.13,15.),c=wo(q+w*.03,33.),d=wo(u,90.),e=wo(u,170.);
   // rounded holes of mixed size: foam is what remains between popped bubbles
   float n=tn(u,5.)*.5+tn(u,11.)*.3+tn(u,23.)*.2; vec2 g=wo(q+.31,11.);
   float h1=smoothstep(.12,.66,a.x+.10*(n-.5)), h2=smoothstep(.10,.70,b.x), h3=smoothstep(.10,.72,c.x), h4=smoothstep(.1,.7,g.x);
   float ridge=1.-smoothstep(0.,.30,a.y-a.x); float lace=pow(h1,.9)*mix(1.,h4,.45)*mix(1.,h2,.40)*mix(1.,h3,.22)+ridge*.16; lace=lace*.80+n*.34-.04;
   float bub=(1.-smoothstep(.0,.55,d.x))*.5+(1.-smoothstep(0.,.6,e.x))*.5; o=vec4(clamp(lace,0.,1.),bub,n,1); }`).render(r, t); return t.texture; }
