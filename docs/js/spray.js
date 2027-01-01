// Spray thrown off the breaking crest. Every droplet cloud reads the wave solver itself and only appears where water is actually breaking.
import { THREE } from './gpu.js';
import { SITE_GLSL } from './site.js';
import { WINDOW_GLSL } from './swe.js';
import { SKY_GLSL } from './sky.js';
import { ENC } from './render.js';
export function spray(ground, n) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const id = new Float32Array(n); id.forEach((_, i) => id[i] = i); g.setAttribute('id', new THREE.InstancedBufferAttribute(id, 1));
  const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: ground.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `precision highp float; precision highp sampler2D; in vec3 position; in float id; uniform mat4 projectionMatrix,viewMatrix; uniform vec3 uCam; out vec2 q; out vec3 vP; out float vA,vS;
` + SITE_GLSL + WINDOW_GLSL + `uniform sampler2D uSurf,uTraceF,uBed; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
void main(){ float L=1.15,ph=fract(id*.61803),k=uTime/L+ph,e=floor(k),t=fract(k)*L; vec2 r=h2(vec2(id,e)),s=h2(vec2(e+3.,id*1.7)); vec2 p=vec2(uCam.x+(r.x-.5)*150.,0.); p.y=uCam.z+(r.y-.35)*105.; p.y-=t*2.6;
  float win=winMask(p,6.); vec2 u=winUv(p); vec4 S=texture(uSurf,u),F=texture(uTraceF,u); float act=win*smoothstep(.16,.42,length(S.yz))*smoothstep(.35,.9,F.x)*smoothstep(.10,.28,S.x); float y=texture(uBed,u).x+S.x+.05+t*(.5+1.1*s.x)-t*t*2.1;
  float sz=mix(.05,.16,s.y)*(1.2-t*.7); vA=act*smoothstep(0.,.10,t)*smoothstep(L,L*.35,t)*.34;  vS=id; vP=vec3(p.x+(s.x-.5)*t*.8,y,p.y); vec3 f=normalize(uCam-vP),R=normalize(vec3(f.z,0,-f.x)),U=cross(f,R); q=position.xy; vec3 w=vP+(R*q.x+U*q.y*.8)*sz; gl_Position=vA<.004?vec4(2,2,2,1):projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `precision highp float; precision highp sampler2D; in vec2 q; in vec3 vP; in float vA,vS; out vec4 o; uniform vec3 uCam; ` + SKY_GLSL + ENC + `
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(q); float d=n(q*2.4+vS); float a=smoothstep(.02,.05,vA*(1.1-r)*(.4+d)); if(r+(d-.5)*.5>.8||a<.5)discard; o=vec4(enc(cFoam*(cShade*.75+uSunE*.55)),1.); }` }));
  m.frustumCulled = false; m.renderOrder = 15; m.layers.set(1); return m;
}
