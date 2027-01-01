// The beach itself: real shoreline (signed distance field baked from OSM) plus a surveyed-style cross-shore profile.
// The same functions exist in GLSL (for the GPU) and JS (for walking).
import { THREE, loadPacked } from './gpu.js';
export const SITE = { N: 512, RES: 2, X0: -512, Z0: -300 };
export const G = 9.81;
// a sandy hollow in the reef flat, deep enough to dive: centre x, z, inner and outer radius, extra depth
export const REEF = { x: 52, z: 74, r0: 13, r1: 31, d: 3.7 };

// Incoming swell measured at ~90 m off the beach: [period s, amplitude m, phase, alongshore wavenumber]
export const SWELL = [
  [13.6, .150, 0.3, .0040], [11.9, .165, 2.1, -.0062], [10.4, .120, 4.0, .0125], [8.7, .085, 5.2, -.0210], [6.9, .060, 1.2, .0300], [5.3, .032, 3.3, -.0420],
];

export const SITE_GLSL = `
uniform sampler2D uSite;
const float G=9.81, PI=3.14159265;
vec4 cubic4(float t){ float t2=t*t,t3=t2*t; return vec4(1.-3.*t+3.*t2-t3, 4.-6.*t2+3.*t3, 1.+3.*t+3.*t2-3.*t3, t3)/6.; }
vec4 texBicubic(sampler2D s, vec2 uv, vec2 size){
  vec2 p=uv*size-.5, f=fract(p); p-=f;
  vec4 x=cubic4(f.x), y=cubic4(f.y);
  vec4 c=p.xxyy+vec2(-.5,1.5).xyxy, w=vec4(x.xz+x.yw, y.xz+y.yw);
  vec4 o=(c+vec4(x.yw,y.yw)/w)/size.xxyy;
  float sx=w.x/(w.x+w.y), sy=w.z/(w.z+w.w);
  return mix(mix(textureLod(s,o.yw,0.),textureLod(s,o.xw,0.),sx),mix(textureLod(s,o.yz,0.),textureLod(s,o.xz,0.),sx),sy);
}
// signed distance to the shoreline (+ seaward), and landward distance past the sand edge
vec2 siteDist(vec2 p){
  vec2 uv=(p-vec2(${SITE.X0}.,${SITE.Z0}.))/${SITE.N * SITE.RES}.;
  vec2 q=clamp(uv,vec2(.004),vec2(.996));
  vec2 v=texBicubic(uSite,q,vec2(${SITE.N}.)).rg;
  vec2 ex=(uv-q)*${SITE.N * SITE.RES}.;
  v.x+=ex.y+abs(ex.x);
  if(ex.x!=0.||ex.y<0.) v.y+=length(ex)*(v.x<0.?1.:0.);
  return v;
}
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
// bed elevation (m above still water) from shoreline distance; foreshore 1:10, berm, terrace, reef flat
float bedOf(vec2 p, float d){
  float s=-d;
  float cusp=.75*sin(p.x*.262+1.3*sin(p.x*.031))+.35*sin(p.x*.11+2.);
  s+=cusp*exp(-(s-4.)*(s-4.)/60.);
  float up=smin(.102*s, 1.62+.007*s, .9);
  float q=max(-s,0.);
  float dn=-smin(.095*q, .85+.0145*q, .7);
  float y=s>0.?up:dn;
  float und=.06*sin(p.x*.21+p.y*.13)+.05*sin(p.x*.09-p.y*.29+1.)+.035*sin(p.x*.47+p.y*.38);
  y+=und*smoothstep(3.,14.,d);
  y-=smoothstep(330.,900.,d)*9.;
  y-=${REEF.d.toFixed(2)}*(1.-smoothstep(${REEF.r0}.,${REEF.r1}.,length(p-vec2(${REEF.x}.,${REEF.z}.))));
  return y;
}
uniform float uTime;
float swellTau(float d){ return d<100.? d/4.6 : 100./4.6+log(1.+(d-100.)*.00196)/.009; }
float swell(vec2 p, float d, float t){
  float T=t+swellTau(d), e=0.;
  ${SWELL.map(([T, a, ph, kx]) => `e+=${a.toFixed(4)}*cos(${(2 * Math.PI / T).toFixed(5)}*T+${ph.toFixed(2)}+${kx.toFixed(5)}*p.x);`).join('\n  ')}
  return e+1.1*e*abs(e);
}
`;

export class Site {
  async load(base = 'data/') {
    const n = SITE.N, half = new Uint16Array(await loadPacked(base + 'site.json'));
    this.data = Float32Array.from(half, v => THREE.DataUtils.fromHalfFloat(v));
    const t = this.tex = new THREE.DataTexture(half, n, n, THREE.RGFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    return this;
  }
  dist(x, z, c = 0) {
    const { N, RES, X0, Z0 } = SITE;
    const u = Math.min(N - 1.01, Math.max(0, (x - X0) / RES - .5)), v = Math.min(N - 1.01, Math.max(0, (z - Z0) / RES - .5));
    const i = u | 0, j = v | 0, f = u - i, g = v - j, D = (a, b) => this.data[(b * N + a) * 2 + c];
    const v0 = (D(i, j) * (1 - f) + D(i + 1, j) * f) * (1 - g) + (D(i, j + 1) * (1 - f) + D(i + 1, j + 1) * f) * g;
    return c ? v0 : v0 + Math.max(0, z - Z0 - N * RES * .996) + Math.max(0, X0 + N * RES * .004 - x, x - X0 - N * RES * .996); // past the map, just count metres
  }
  bed(x, z) {
    const d = this.dist(x, z); let s = -d;
    const cusp = .75 * Math.sin(x * .262 + 1.3 * Math.sin(x * .031)) + .35 * Math.sin(x * .11 + 2);
    s += cusp * Math.exp(-(s - 4) * (s - 4) / 60);
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
    const q = Math.max(-s, 0);
    let y = s > 0 ? smin(.102 * s, 1.62 + .007 * s, .9) : -smin(.095 * q, .85 + .0145 * q, .7);
    const und = .06 * Math.sin(x * .21 + z * .13) + .05 * Math.sin(x * .09 - z * .29 + 1) + .035 * Math.sin(x * .47 + z * .38);
    const k = Math.min(1, Math.max(0, (d - 3) / 11));
    const o = Math.min(1, Math.max(0, (d - 330) / 570)), h = Math.min(1, Math.max(0, (Math.hypot(x - REEF.x, z - REEF.z) - REEF.r0) / (REEF.r1 - REEF.r0)));
    return y + und * k * k * (3 - 2 * k) - 9 * o * o * (3 - 2 * o) - REEF.d * (1 - h * h * (3 - 2 * h));
  }
  shoreZ(x) { // z of the waterline at this x
    let a = -100, b = 420;
    for (let z = a; z < b; z += 4) if (this.dist(x, z) > 0) { b = z; a = z - 4; break; }
    for (let i = 0; i < 12; i++) { const m = (a + b) / 2; this.dist(x, m) > 0 ? b = m : a = m; }
    return (a + b) / 2;
  }
  sandEdgeZ(x) { // z where sand meets the hotel terraces
    const zs = this.shoreZ(x);
    for (let z = zs - 4; z > zs - 90; z -= .5) if (this.dist(x, z, 1) > 0) return z;
    return zs - 40;
  }
}
// places built after the map: where each one meets the sea wall, and how wide it is
export const PLACES = { shop: { x: 104.5, w: 12 }, cafe: { x: 169, w: 13 } };
export const CANOE_X = 138; // where the crew waits with the outrigger
