// Shared rendering pieces: tone-aware colour encoding, cascaded soft sun shadows, scanned-material library.
import { THREE } from './gpu.js';
const v = x => ({ value: x });
// uniforms every material shares
export const shared = { uRide: { value: new THREE.Vector4(0, 0, 0, 0) }, uRoom: { value: new THREE.Vector4(0, 0, 0, 1) }, uRoomK: { value: 0 }, uFire: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uEnc: v(1), uFrameN: v(0), uCsm: v([new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()]), uCsmT: v(new THREE.Vector3()), uCsmD: v(1), uCsmOn: v(0), uLR: v(new THREE.Vector3()), uLU: v(new THREE.Vector3()), uNight: v(0), uT: v(0), uPixA: v(.001), uMirror: v(0), uHi: v(0), uGlow: v(1), uSeaY: v(-99), uDeep: v(0), uTopY: v(.12), uBoat: v(new THREE.Vector2(1e5, 1e5)), uPM: v(new THREE.Matrix4()) };
// Scene colour is stored as c/(1+k*max(c)) so that multisample and temporal averaging happen in display-like space. Averaging raw HDR makes edges against the sun crawl.
export const ENC = `uniform float uEnc; vec3 enc(vec3 c){ c=max(c,0.); return c/(1.+uEnc*max(c.r,max(c.g,c.b))); } vec3 dec(vec3 c){ return c/max(1.-uEnc*max(c.r,max(c.g,c.b)),.0006); }
uniform float uFrameN,uMirror; float ign(vec2 p){ p+=5.588238*mod(uFrameN,64.); return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;
// three cascades in one atlas; penumbra from the real angular size of the sun; receiver-plane bias because the sun is grazing
export const CSM = `uniform mat4 uCsm[3]; uniform vec3 uCsmT,uLR,uLU; uniform float uCsmD,uCsmOn;
float csmZ(sampler2D m,vec2 u){ return dot(textureLod(m,u,0.),vec4(1.,1./256.,1./65536.,1./16777216.)*255./256.); }
float csmT(sampler2D m,vec2 p,vec2 o,float zr,float N2){ vec2 q=p*N2-.5,i=floor(q),f=q-i; vec4 z; for(int k=0;k<4;k++){ vec2 g=clamp((i+vec2(k&1,k>>1)+.5)/N2,.002,.998); z[k]=step(zr,csmZ(m,o+g*.5)); } return mix(mix(z.x,z.y,f.x),mix(z.z,z.w,f.x),f.y); }
float sunShadow(sampler2D m,vec3 P,vec3 N,vec3 L,float extra){ if(uCsmOn<.5)return 1.; if(dot(N,L)<0.)N=-N;
  for(int i=0;i<3;i++){ float T=uCsmT[i]; vec4 q=uCsm[i]*vec4(P+N*T*1.6+L*(T*.8+extra),1.); vec2 e=min(q.xy,1.-q.xy); float E=min(e.x,e.y); if(E>.01&&q.z<1.){ vec2 o=vec2(i&1,i>>1)*.5; float h=.75/uCsmN2; float s=(csmT(m,q.xy+vec2(h,h*.4),o,q.z,uCsmN2)+csmT(m,q.xy+vec2(-h*.4,h),o,q.z,uCsmN2)+csmT(m,q.xy+vec2(-h,-h*.4),o,q.z,uCsmN2)+csmT(m,q.xy+vec2(h*.4,-h),o,q.z,uCsmN2))*.25; s=smoothstep(.18,.82,s); return i==2?mix(1.,s,smoothstep(.02,.08,E)):s; } }
  return 1.; }
`;
export function cascades(light, N, radii = [17, 80, 400], depth = 2200) {
  const s = light.shadow, cam = s.camera, f = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), P = new THREE.Matrix4(), half = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  s.mapSize.set(N, N); s._viewportCount = 3; s._viewports = [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(1, 0, 1, 1), new THREE.Vector4(0, 1, 1, 1)]; s._frameExtents.set(2, 2);
  shared.uCsmT.value.set(...radii.map(r => 2 * r / N)); shared.uCsmD.value = depth; s.at = new THREE.Vector3(); s.fwd = new THREE.Vector3();
  s.casters = []; s.restore = () => { for (const c of s.casters) c.o.visible = !c.only && !c.o.userData.off && (c.o.count === undefined || c.o.count > 0); };
  s.updateMatrices = (l, i) => { for (const c of s.casters) c.o.visible = i <= c.k && !c.o.userData.off && (c.o.count === undefined || c.o.count > 0); const R = radii[i], dir = f.copy(s.sun), tx = 2 * R / N; const c = s.at.clone().addScaledVector(s.fwd, R * [.72, .55, .3][i]); c.y = shared.uDeep.value ? -3 : [2, 9, 60][i] + (s.lift || 0);
    cam.left = cam.bottom = -R; cam.right = cam.top = R; cam.near = 0; cam.far = depth; cam.updateProjectionMatrix(); cam.position.copy(c).addScaledVector(dir, depth * .5); cam.up.copy(up); cam.lookAt(c); cam.updateMatrixWorld();
    const r = shared.uLR.value.setFromMatrixColumn(cam.matrixWorld, 0), u = shared.uLU.value.setFromMatrixColumn(cam.matrixWorld, 1), a = c.dot(r), b = c.dot(u); cam.position.addScaledVector(r, Math.round(a / tx) * tx - a).addScaledVector(u, Math.round(b / tx) * tx - b); cam.updateMatrixWorld();
    P.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); s._frustum.setFromProjectionMatrix(P); shared.uCsm.value[i].multiplyMatrices(half, P); };
  return { glsl: ENC + CSM.replaceAll('uCsmN2', `${N}.`) };
}

// ------------------------------------------------------------------ scanned materials in a texture array
export const LAYER = { plaster: 0, stucco: 1, concrete: 2, shingle: 3, paving: 4, lava: 5, planks: 6, teak: 7, trunk: 8, fabric: 9, grass: 10, tile: 11 };
export async function library(r, size) {
  const n = 12, load = async (k, i) => { const b = await (await fetch(`tex/${k}${i}.jpg`)).blob(); return createImageBitmap(b, { resizeWidth: size, resizeHeight: size, resizeQuality: 'high', colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
  const make = async (k, srgb) => { const d = new Uint8Array(size * size * 4 * n), c = new OffscreenCanvas(size, size), x = c.getContext('2d', { willReadFrequently: true }); const im = await Promise.all([...Array(n).keys()].map(i => load(k, i))); im.forEach((b, i) => { x.drawImage(b, 0, 0); d.set(x.getImageData(0, 0, size, size).data, i * size * size * 4); b.close(); });
    const t = new THREE.DataArrayTexture(d, size, size, n); Object.assign(t, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, wrapS: 1000, wrapT: 1000, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()), needsUpdate: true }); r.initTexture(t); t.image.data = null; t.source.data.data = null; return t; };
  shared.uAlb = v(await make('a', true)); return shared;
}
