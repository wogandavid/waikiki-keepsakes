// Everyone else on the beach: seven simple bodies, a table of poses solved once with the shared rig, drawn as instances.
import { crewPoses } from './stroke.js';
import { hulaPoses } from './hula.js';
import { THREE } from './gpu.js';
import { std } from './mat.js';
import { shared } from './render.js';
import { Rig, partGeo, faceTexture, hex, FOLK_V, FOLK_F, FACE_NORMAL, SURF, GLOSS } from './folk.js';
let sd = 777; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), pick = a => a[(R() * a.length) | 0], PI = Math.PI;
const SKIN = ['#f6d3b4', '#efc09a', '#e0a77c', '#c98a5e', '#a86a44', '#7d4b30', '#f3c7a4'], HAIR = ['#2a1b18', '#1d1716', '#4a2f22', '#6d4527', '#b98a4e', '#8a8580'], CLOTH = ['#e8604c', '#f2a63b', '#2f7fb5', '#36a39a', '#f4ead7', '#d9567c', '#3c4f86', '#8bc06a', '#f6d364', '#7a5aa6', '#fafafa'];

// pose table, body facing +z, ground at 0, hips at .88 when standing
export const POSES = {
  stand: { hip: [.02, -.006, 0], hipR: [0, 0, .03], chest: [0, .05, -.03], armL: [.05, .13, .22], armR: [-.03, .12, .25], legL: [.03, .04, .05], legR: [.06, .10, .12] },
  talk: { hip: [-.02, -.006, 0], hipR: [0, 0, -.03], head: [.02, .15, 0], armL: [.5, .15, 1.5, .1], armR: [.75, .22, 1.35], handR: [-.3, 0, 0], legL: [.05, .1, .1], legR: [0, .04, .04] },
  phone: { chest: [.08, 0, 0], neck: [.2, 0, 0], head: [.22, 0, 0], armL: [.55, .06, 1.6, .3], armR: [.55, .06, 1.65, .3], legL: [.0, .06, .04], legR: [.05, .08, .1] },
  akimbo: { hip: [0, -.004, 0], chest: [-.06, 0, 0], armL: { to: [.165, .93, .05], pole: [1, 0, -.4] }, armR: { to: [-.165, .93, .05], pole: [-1, 0, -.4] }, legL: [.0, .11, .03], legR: [.0, .11, .03] },
  wade: { hip: [0, -.01, 0], chest: [.03, .1, 0], armL: [.25, .55, .7], armR: [.2, .6, .6], legL: [.12, .08, .12], legR: [-.08, .08, .10] },
  seat: { hip: [0, -.40, -.02], hipR: [-.06, 0, 0], chest: [.04, 0, 0], armL: { to: [.13, .64, .28], pole: [.6, -.3, -.6] }, armR: { to: [-.13, .64, .28], pole: [-.6, -.3, -.6] }, legL: [1.48, .06, 1.46], legR: [1.5, .08, 1.40] },
  chair: { hip: [0, -.72, .02], hipR: [-.50, 0, 0], head: [.35, 0, 0], armL: { to: [.29, .33, .18], pole: [.6, -.4, -.6] }, armR: { to: [-.29, .33, .18], pole: [-.6, -.4, -.6] }, legL: { to: [.10, .07, .78], pole: [.1, 1, .2] }, legR: { to: [-.13, .07, .72], pole: [-.1, 1, .2] }, footL: [-.5, .1, 0], footR: [-.5, -.1, 0] },
  knees: { hip: [0, -.775, -.06], hipR: [-.16, 0, 0], spine: [.18, 0, 0], chest: [.12, 0, 0], armL: { to: [.10, .40, .36], pole: [.8, -.3, -.2] }, armR: { to: [-.10, .40, .36], pole: [-.8, -.3, -.2] }, legL: { to: [.10, .06, .42], pole: [.12, 1, .3] }, legR: { to: [-.10, .06, .42], pole: [-.12, 1, .3] }, footL: [0, .1, 0], footR: [0, -.1, 0] },
  lean: { hip: [0, -.79, 0], hipR: [-.52, 0, 0], head: [.38, 0, 0], armL: { to: [.24, .05, -.38], pole: [.3, 0, -1] }, armR: { to: [-.24, .05, -.38], pole: [-.3, 0, -1] }, handL: [-1.2, 0, 0], handR: [-1.2, 0, 0], legL: { to: [.10, .06, .74], pole: [.1, 1, 0] }, legR: { to: [-.09, .06, .50], pole: [-.1, 1, .2] }, footL: [-1., .2, 0], footR: [-.1, 0, 0] },
  cross: { hip: [0, -.785, 0], hipR: [-.06, 0, 0], spine: [.1, 0, 0], armL: { to: [.24, .24, .24], pole: [.9, -.1, -.4] }, armR: { to: [-.24, .24, .24], pole: [-.9, -.1, -.4] }, legL: { to: [-.10, .07, .26], pole: [1.2, .25, .5] }, legR: { to: [.10, .08, .20], pole: [-1.2, .25, .5] }, footL: [.6, -1., 0], footR: [.6, 1., 0] },
  prone: { hip: [0, -.785, 0], hipR: [1.55, 0, 0], head: [-.12, .9, 0], neck: [-.1, .3, 0], armL: { to: [.20, .06, .62], pole: [1, 0, .1] }, armR: { to: [-.20, .06, .62], pole: [-1, 0, .1] }, legL: [.02, .08, .0], legR: [.02, .10, .06], footL: [1.0, 0, 0], footR: [1.0, 0, 0] },
  supine: { hip: [0, -.775, 0], hipR: [-1.56, 0, 0], head: [.12, 0, 0], armL: { to: [.13, .12, -.70], pole: [1, 0, -.2] }, armR: { to: [-.28, .05, -.05], pole: [-1, 0, 0] }, legL: [.02, .07, .0], legR: { to: [-.10, .06, .44], pole: [0, 1, .2] }, footR: [0, 0, 0], footL: [.4, .2, 0] },
  elbows: { hip: [0, -.785, 0], hipR: [1.42, 0, 0], spine: [-.35, 0, 0], chest: [-.35, 0, 0], head: [-.45, 0, 0], armL: { to: [.10, .05, .66], pole: [.6, -.9, 0] }, armR: { to: [-.10, .05, .66], pole: [-.6, -.9, 0] }, legL: [.08, .05, .9], legR: [.08, .05, 1.3], footL: [.9, 0, 0], footR: [.9, 0, 0] },
  float: { hip: [0, 0, 0], hipR: [.10, 0, 0], head: [-.1, 0, 0], armL: [.75, 1.05, .5], armR: [.75, 1.05, .5], legL: [.35, .12, .6], legR: [-.1, .10, .5] },
  board: { hip: [0, -.76, 0], hipR: [.08, 0, 0], armL: { to: [.16, .16, .24], pole: [.8, -.2, -.5] }, armR: { to: [-.16, .16, .24], pole: [-.8, -.2, -.5] }, legL: [1.25, .62, 1.3], legR: [1.25, .62, 1.3] },
  paddle: { hip: [0, -.80, 0], hipR: [1.52, 0, 0], spine: [-.18, 0, 0], chest: [-.20, 0, 0], head: [-.7, 0, 0], armL: { to: [.36, -.05, .60], pole: [.8, .5, 0] }, armR: { to: [-.34, .02, .15], pole: [-.8, .5, 0] }, legL: [.02, .04, .1], legR: [.02, .04, .15], footL: [1.0, 0, 0], footR: [1.0, 0, 0] },
};
Object.assign(POSES, crewPoses(), hulaPoses());
// startled, waving, laughing, unimpressed: the same gestures standing, on the sand, in a low chair and on a bench
{ const L = { stand: POSES.stand, sit: POSES.cross, chair: { ...POSES.chair, hipR: [-.22, 0, 0], head: undefined }, seat: POSES.seat }, G = {
  gasp: { spine: [-.10, 0, 0], chest: [-.16, 0, 0], head: [-.14, 0, 0], armL: [1.7, .85, 1.0], armR: [1.7, .85, 1.0] },
  hi1: { chest: [0, -.06, .05], head: [-.05, 0, .10], armR: [2.75, .30, .45], armL: [.25, .22, .5] }, hi2: { chest: [0, -.06, .02], head: [-.05, 0, .02], armR: [2.55, .85, .30], armL: [.25, .22, .5] },
  lol1: { spine: [-.10, 0, 0], chest: [-.18, 0, 0], head: [-.30, 0, .05], armL: { to: [.05, 1.02, .19], pole: [1, -.2, -.3], chest: 1 }, armR: { to: [-.05, 1.05, .19], pole: [-1, -.2, -.3], chest: 1 } }, lol2: { spine: [.10, 0, 0], chest: [.12, 0, 0], head: [.04, 0, -.05], armL: { to: [.05, 1.02, .18], pole: [1, -.2, -.3], chest: 1 }, armR: { to: [-.05, 1.05, .18], pole: [-1, -.2, -.3], chest: 1 } },
  huff: { chest: [-.06, 0, 0], neck: [-.05, .3, 0], head: [-.14, .45, 0], armL: { to: [-.11, 1.13, .19], pole: [1, -.5, .2], chest: 1 }, armR: { to: [.11, 1.17, .17], pole: [-1, -.5, .2], chest: 1 } } };
  for (const l in L) for (const g in G) { const { hip, hipR, legL, legR, footL, footR } = L[l]; POSES[l + '_' + g] = { hip, hipR, legL, legR, footL, footR, ...G[g] }; } }
// how far a body reaches behind and ahead of its middle
const BODY = { prone: [-.80, .70], elbows: [-.80, .55], supine: [-.72, .80], lean: [-.35, .70], knees: [-.12, .40], cross: [-.12, .25], chair: [-.35, .70] };
// one walking stride; u in 0..1, w: 0 stroll .. 1 jog, S: metres per step
export function gait(u, S, w, rig, o = {}) { const st = Math.min(.62 - .22 * w, .448 / S), fly = Math.min(1, Math.max(0, (S - 1.12) / .5)), T = 2 * S * st, L = (k, s) => { const q = ((u + k) % 1 + 1) % 1; let z, y = 0, r = 0; if (q < st) { const f = q / st; z = T * (.5 - f); r = f < .14 ? -.32 * (1 - f / .14) * (1 - w * .6) : f > .62 ? (f - .62) / .38 * (.75 + .25 * w) : 0; if (r > 0) y = Math.sin(r) * .10; if (r < 0) y = -r * .03; } else { const f = (q - st) / (1 - st), e = f * f * (3 - 2 * f); z = T * (e - .5); y = Math.sin(PI * Math.pow(f, .8)) * (.055 + .17 * w + .06 * fly) + Math.sin(.75) * .10 * (1 - e) ** 2; r = (.75 + .35 * w) * (1 - f) ** 1.5 - .3 * f * f; } return { to: [s * (.078 - .02 * w), .082 + y + (o['y' + (s > 0 ? 'L' : 'R')] ?? 0), z - .018 - .02 * w], r }; };
  const l = L(0, 1), r = L(.5, -1), c = Math.cos(4 * PI * u), s = Math.sin(2 * PI * u + .35), A = .40 + .32 * w + .22 * fly; const drop = -.020 - .045 * w;
  return { hip: [.012 * Math.sin(2 * PI * u) * (1 - w * .5), drop - c * (.013 + .022 * w + .016 * fly), 0], hipR: [.03 + .10 * w + .07 * fly, .10 * Math.cos(2 * PI * u), .035 * Math.sin(2 * PI * u)], spine: [.02 + .08 * w, -.10 * Math.cos(2 * PI * u), -.02 * Math.sin(2 * PI * u)], chest: [0, -.09 * Math.cos(2 * PI * u), 0], neck: [-.02 - .08 * w, .06 * Math.cos(2 * PI * u), 0], head: [-.02 - .06 * w, .03 * Math.cos(2 * PI * u), 0], legL: { to: l.to }, footL: [l.r, .06, 0], legR: { to: r.to }, footR: [r.r, -.06, 0], armL: [-A * Math.cos(2 * PI * u) + .05 + .1 * w, .13, .25 + .95 * w + .16 * Math.max(0, -Math.cos(2 * PI * u))], armR: [A * Math.cos(2 * PI * u) + .05 + .1 * w, .13, .25 + .95 * w + .16 * Math.max(0, Math.cos(2 * PI * u))], tail: [.05 * c, 0, .06 * s] }; }

const SK = `attribute vec4 iP,iA,iB,iC; attribute vec3 iH; uniform highp sampler2D uPose; uniform float uNb;
mat4 bone_(int b,int p){ vec4 a=texelFetch(uPose,ivec2(b*3,p),0),c=texelFetch(uPose,ivec2(b*3+1,p),0),d=texelFetch(uPose,ivec2(b*3+2,p),0); return transpose(mat4(a,c,d,vec4(0,0,0,1))); }
mat4 pose_(int p){ return bone_(int(bi.x+.5),p)*bw.x+bone_(int(bi.y+.5),p)*bw.y+bone_(int(bi.z+.5),p)*bw.z+bone_(int(bi.w+.5),p)*bw.w; }
mat4 skin_(){ mat4 a=pose_(int(iP.x+.5)); return iP.z>.001?a*(1.-iP.z)+pose_(int(iP.y+.5))*iP.z:a; }
`;
const SWAY = `{ float s_=iP.w*6.28; if(iP.z<=.001){ float k_=transformed.y*transformed.y*.004; transformed.xz+=k_*vec2(sin(uT*.62+s_*3.),cos(uT*.47+s_*5.)); transformed.y+=.005*sin(uT*1.5+s_*7.)*smoothstep(.9,1.3,transformed.y); } }`;
export const NW = 12;
export class People {
  constructor(scene, data, { max = [16, 200], far = [16, 700] } = {}) {
    this.items = []; this.far = far; this.max = max; this.O = new THREE.Object3D(); const names = [...Object.keys(POSES), ...Array.from({ length: NW }, (_, i) => 'walk' + i)]; this.pi = Object.fromEntries(names.map((n, i) => [n, i])); const tex = { value: faceTexture({ S: 256, lashes: .4 }) };
    this.b = data.types.map(q => { const rig = new Rig(q.J, data.par), nb = data.par.length, m = new Float32Array(names.length * nb * 12); names.forEach((n, p) => { rig.solve(POSES[n] ?? gait(+n.slice(4) / NW, .60, 0, rig)); rig.M.forEach((M, b) => { const e = M.elements, k = (p * nb + b) * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) m[k + r * 4 + c] = e[c * 4 + r]; }); });
      const t = new THREE.DataTexture(m, nb * 3, names.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; const inject = s => { Object.assign(s.uniforms, { uPose: { value: t }, uFaceT: tex, uFace: { value: 0 } }); s.uniforms.uT ??= shared.uT; };
      const mat = std(0xffffff, .8, { side: THREE.DoubleSide, defines: { RAW: 1, RIM: 1 } }, s => { inject(s);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FOLK_V + SK + 'varying vec3 vC; varying float vF;').replace('#include <beginnormal_vertex>', `mat4 sk_=skin_(); vec3 objectNormal=normal; ${FACE_NORMAL} objectNormal=normalize(mat3(sk_)*objectNormal);`).replace('#include <begin_vertex>', `vec3 transformed=(sk_*vec4(position,1.)).xyz; ${SWAY} vF=iA.w; vR=position; vRn=normal; vZ=zn; vC=zn<.5?iA.rgb:zn<1.5?iH:zn<2.5?iB.rgb:zn<8.5?iC.rgb:vec3(.88,.74,.50);`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying float vF;\n' + FOLK_F).replace('#include <color_fragment>', 'diffuseColor.rgb=vC;\n' + SURF + `if(vZ>1.5&&vZ<2.5){ float h=fh(floor(vC.rg*251.)); if(h>.72){ float n=fv(vR.xy*24.+vR.z*17.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.92,.82),smoothstep(.62,.64,n)*.9); } else if(h>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.92,.84),step(.5,fract(vR.y*13.))*.85); }`).replace('#include <opaque_fragment>', GLOSS + '\n#include <opaque_fragment>').replace('floor(uFace+.5)', 'floor(vF+.5)'); });
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depth.onBeforeCompile = s => { inject(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bi,bw;\n' + SK).replace('#include <begin_vertex>', 'vec3 transformed=(skin_()*vec4(position,1.)).xyz;'); }; depth.customProgramCacheKey = () => 'crowdd';
      const mk = (g, n, layer) => { const I = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }, a = { iP: I('iP', 4), iA: I('iA', 4), iB: I('iB', 4), iC: I('iC', 4), iH: I('iH', 3) }, m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = depth; m.layers.set(layer); m.count = 0; m.visible = false; m.userData = { a, casc: 1 }; scene.add(m); return m; };
      return { q, l: q.lod.map((l, i) => mk(partGeo(l, () => [1, 1, 1]), max[i], 2)) }; });
  }
  add(o) { const c = o.c ?? {}, H = v => Array.isArray(v) ? v : hex(v); const it = { y: 0, ry: 0, s: rr(.94, 1.06) * (o.t > 3 ? 1.07 : 1), ph: R(), skin: H(c.skin ?? pick(SKIN)), hair: H(c.hair ?? pick(HAIR)), top: H(c.top ?? pick(CLOTH)), bot: H(c.bot ?? pick(CLOTH)), ...o }; it.p = this.pi[o.pose] ?? 0; this.items.push(it); return it; }
  solid(q) { return q.solid; }
  gap(q, x, z) { const s = Math.sin(q.ry), c = Math.cos(q.ry), dx = x - q.x, dz = z - q.z, l = dx * s + dz * c, w = dx * c - dz * s, [a, b] = BODY[q.pose] ?? [0, 0]; return Math.hypot(w, l - Math.min(b, Math.max(a, l))) - .40; }
  // whoever is lying or sitting right here
  touch(x, z) { for (const q of this.items) if (q.solid && Math.abs(q.x - x) < 1.3 && Math.abs(q.z - z) < 1.3 && this.gap(q, x, z) < 0) return q; return null; }
  update(x, z, fw) {
    const n = this.b.map(() => [0, 0]), O = this.O, w0 = this.pi.walk0, near = [];
    for (const it of this.items) { const D = Math.hypot(it.x - x, it.z - z); if (it.off || D > this.far[1] || fw && D > 25 && (it.x - x) * fw.x + (it.z - z) * fw.z < -6) continue; const b = this.b[it.t], c = n[it.t]; const k = D < this.far[0] && c[0] < this.max[0] ? 0 : 1; if (c[k] >= this.max[k]) continue;
      O.position.set(it.x, it.y + (it.hop || 0), it.z); O.rotation.set(it.rx || 0, it.ry + (it.turn || 0), it.rz || 0, 'YXZ'); O.scale.setScalar(it.s); O.updateMatrix(); let a = it.p, e = it.p, m = 0; if (it.mix) { [a, e, m] = it.mix; m = Math.max(.0011, m); } else if (it.walk != null) { const f = (it.walk % 1 + 1) % 1 * NW, i = Math.floor(f); a = w0 + i % NW; e = w0 + (i + 1) % NW; m = Math.max(.0011, f - i); }
      const M = b.l[k], i = c[k]++, u = M.userData.a; M.setMatrixAt(i, O.matrix); u.iP.setXYZW(i, a, e, m, it.ph); u.iA.setXYZW(i, ...it.skin, it.face || 0); u.iB.setXYZW(i, ...it.top, 0); u.iC.setXYZW(i, ...it.bot, 0); u.iH.setXYZ(i, ...it.hair); }
    this.b.forEach((b, i) => b.l.forEach((M, j) => { M.count = n[i][j]; M.visible = M.count > 0; if (M.count) { M.instanceMatrix.needsUpdate = true; for (const k in M.userData.a) M.userData.a[k].needsUpdate = true; } }));
  }
}
export const loadPeople = async () => (await fetch('data/npc.json')).json();
