// Finishing for the painted look: clean multisampled edges, a little bloom, a gentle colour grade.
import { THREE, Pass, target } from './gpu.js';
import { ENC, shared } from './render.js';
const CL = { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping }, v = x => ({ value: x }), V2 = () => v(new THREE.Vector2(1, 1));
const DOWN = ENC + `uniform sampler2D uS; uniform vec2 uPx; uniform float uFirst; out vec4 o; vec3 t(vec2 k){ vec3 c=textureLod(uS,vUv+k*uPx,0.).rgb; if(uFirst>.5){ c=dec(c); float m=max(c.r,max(c.g,c.b)); c*=smoothstep(.92,1.5,m); } return c; }
void main(){ vec3 s=t(vec2(0))*4.; s+=t(vec2(-1,-1))+t(vec2(1,-1))+t(vec2(-1,1))+t(vec2(1,1)); o=vec4(s/8.,1); }`;
const UP = `uniform sampler2D uS,uB; uniform vec2 uPx; out vec4 o; 
void main(){ vec3 s=vec3(0); for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)s+=textureLod(uS,vUv+vec2(x,y)*uPx,0.).rgb*float((2-abs(x))*(2-abs(y)))/16.; o=vec4(textureLod(uB,vUv,0.).rgb+s*.9,1); }`;
const FINAL = ENC + `uniform sampler2D uS,uB; uniform float uTime,uWater; uniform vec2 uRes; out vec4 o;
void main(){ vec2 u=vUv; vec3 c=dec(min(texture(uS,u).rgb,vec3(.999/max(uEnc,.001)))); c+=texture(uB,u).rgb*.20; vec2 q=(vUv-.5)*vec2(min(1.,uRes.x/uRes.y),min(1.,uRes.y/uRes.x)); c*=1.-.10*smoothstep(.35,.8,length(q));
  c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c)); /* soft shoulder above .7 */
  float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.12),0.); c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); 
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(c+(g-.5)/255.,1); }`;
export class Post {
  constructor(r, { msaa = 4 } = {}) { this.r = r; this.msaa = msaa; const E = { uEnc: shared.uEnc, uFrameN: shared.uFrameN, uMirror: shared.uMirror };
    this.d = new Pass(DOWN, { ...E, uS: v(null), uPx: V2(), uFirst: v(0) }); this.u = new Pass(UP, { uS: v(null), uB: v(null), uPx: V2() }); this.f = new Pass(FINAL, { ...E, uS: v(null), uB: v(null), uTime: v(0), uWater: v(0), uRes: V2() }); }
  size(w, h, W, H) { for (const t of [this.hdr, ...(this.m || []), ...(this.nn || [])]) t?.dispose();
    this.hdr = target(w, h, { ...CL, depthBuffer: true, samples: this.msaa }); this.m = []; this.nn = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.m.push(target(a, b, CL)); this.nn.push(target(a, b, CL)); } Object.assign(this, { w, h, W, H }); }
  finish(t) { const { r, d, u, f, W, H } = this; let S = this.hdr; d.uniforms.uFirst.value = 1; for (const m of this.m) { d.uniforms.uS.value = S.texture; d.uniforms.uPx.value.set(1 / S.width, 1 / S.height); d.render(r, m); S = m; d.uniforms.uFirst.value = 0; }
    let acc = this.m[4]; for (let i = 3; i >= 0; i--) { u.uniforms.uS.value = acc.texture; u.uniforms.uB.value = this.m[i].texture; u.uniforms.uPx.value.set(1 / acc.width, 1 / acc.height); u.render(r, this.nn[i]); acc = this.nn[i]; }
    const g = f.uniforms; g.uS.value = this.hdr.texture; g.uB.value = acc.texture; g.uTime.value = t; g.uRes.value.set(W, H); f.render(r, null); }
}
