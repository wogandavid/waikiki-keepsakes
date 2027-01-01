// Wind ripples and chop: directional wave spectrum -> inverse FFT on the GPU, three length scales at once.
import { THREE, Pass, target } from './gpu.js';
const N = 256, LOG = 8;
export const PATCH = [57.1, 11.3, 2.35]; // metres
const EVOLVE = `uniform sampler2D uH0,uH1,uH2; uniform float uTime; uniform vec3 uL;
layout(location=0) out vec4 a; layout(location=1) out vec4 b; layout(location=2) out vec4 c;
vec4 ev(sampler2D s,float L){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 h=texelFetch(s,i,0); vec2 n=vec2(i); n-=step(vec2(${N / 2}.),n)*${N}.; vec2 k=n*6.2831853/L; float K=length(k); float w=sqrt(9.81*K*(1.+K*K/136900.)*1.+1e-9);
  float C=cos(w*uTime),S=sin(w*uTime); vec2 H=vec2(h.x*C-h.y*S,h.x*S+h.y*C)+vec2(h.z*C+h.w*S,-h.z*S+h.w*C); // h0(k)e^{iwt}+conj(h0(-k))e^{-iwt}
  return vec4(H-k.x*H, -H.y*k.y, H.x*k.y); }
void main(){ a=ev(uH0,uL.x); b=ev(uH1,uL.y); c=ev(uH2,uL.z); }`;
const FFT = `uniform sampler2D uA,uB,uC; uniform int uNs,uDir; layout(location=0) out vec4 a; layout(location=1) out vec4 b; layout(location=2) out vec4 c;
vec4 mul(vec4 z,vec2 w){ return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); int i=uDir==0?p.x:p.y; int r=i%(2*uNs),k=r%uNs,j=(i/(2*uNs))*uNs+k; ivec2 q0=uDir==0?ivec2(j,p.y):ivec2(p.x,j),q1=uDir==0?ivec2(j+${N / 2},p.y):ivec2(p.x,j+${N / 2});
  float t=3.14159265*float(k)/float(uNs); vec2 w=vec2(cos(t),sin(t))*(r<uNs?1.:-1.);
  a=texelFetch(uA,q0,0)+mul(texelFetch(uA,q1,0),w); b=texelFetch(uB,q0,0)+mul(texelFetch(uB,q1,0),w); c=texelFetch(uC,q0,0)+mul(texelFetch(uC,q1,0),w); }`;
const OUT = `uniform sampler2D uA; out vec4 o; void main(){ vec4 v=texelFetch(uA,ivec2(gl_FragCoord.xy),0); o=vec4(v.xyz,v.y*v.y+v.z*v.z); }`;

export class Ripples {
  constructor(r, { wind = 6.2, dir = [-.77, .64] } = {}) {
    this.r = r; const f = { type: THREE.FloatType, minFilter: 1003, magFilter: 1003, count: 3 };
    this.a = target(N, N, f); this.b = target(N, N, f); this.variance = [];
    this.out = PATCH.map(() => target(N, N, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8 }));
    let seed = 1234567; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(6.2831853 * R());
    const kp = 9.81 / (wind * wind) * 2.6, cut = [2 * Math.PI / PATCH[1] * 5, 2 * Math.PI / PATCH[2] * 5];
    const tex = PATCH.map((L, c) => {
      const h0 = new Float32Array(N * N * 2), dk = 2 * Math.PI / L; let v = 0;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const kx = (i < N / 2 ? i : i - N) * dk, kz = (j < N / 2 ? j : j - N) * dk, k = Math.hypot(kx, kz), q = (j * N + i) * 2; if (k < 1e-6) continue;
        const lo = c ? cut[c - 1] : 0, hi = c < 2 ? cut[c] : 1e9; const band = Math.min(1, Math.max(0, (k / lo - .85) / .3 || (lo ? 0 : 1))) * (1 - Math.min(1, Math.max(0, (k / hi - .85) / .3)));
        const cs = (kx * dir[0] + kz * dir[1]) / k, spread = (cs > 0 ? .85 * cs * cs + .1 : .06 * cs * cs + .03) / 1.75, B = .0078 * Math.exp(-1.25 * (kp / k) ** 2) * Math.exp(-((k / 340) ** 2));
        const psi = B / k ** 4 * spread * band * dk * dk, a = Math.sqrt(psi) / 2; h0[q] = gauss() * a; h0[q + 1] = gauss() * a; v += psi * k * k * 1; }
      const d = new Float32Array(N * N * 4);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = (j * N + i), m = ((N - j) % N) * N + (N - i) % N; d[q * 4] = h0[q * 2]; d[q * 4 + 1] = h0[q * 2 + 1]; d[q * 4 + 2] = h0[m * 2]; d[q * 4 + 3] = -h0[m * 2 + 1]; }
      this.variance.push(v); const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; });
    this.pe = new Pass(EVOLVE, { uH0: { value: tex[0] }, uH1: { value: tex[1] }, uH2: { value: tex[2] }, uTime: { value: 0 }, uL: { value: new THREE.Vector3(...PATCH) } });
    this.pf = new Pass(FFT, { uA: { value: null }, uB: { value: null }, uC: { value: null }, uNs: { value: 1 }, uDir: { value: 0 } });
    this.po = new Pass(OUT, { uA: { value: null } });
    this.textures = this.out.map(t => t.texture);
  }
  update(t) {
    this.pe.uniforms.uTime.value = t; this.pe.render(this.r, this.a); let s = this.a, d = this.b; const u = this.pf.uniforms;
    for (let dir = 0; dir < 2; dir++) for (let i = 0; i < LOG; i++) { u.uA.value = s.textures[0]; u.uB.value = s.textures[1]; u.uC.value = s.textures[2]; u.uNs.value = 1 << i; u.uDir.value = dir; this.pf.render(this.r, d); [s, d] = [d, s]; }
    for (let c = 0; c < 3; c++) { this.po.uniforms.uA.value = s.textures[c]; this.po.render(this.r, this.out[c]); }
  }
}
