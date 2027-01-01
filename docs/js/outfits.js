// Things to wear: hats, sunglasses and sundresses from Hibiscus Mart. A dress is the same tee and skirt with a print painted on and a softer hem.
import { THREE } from './gpu.js';
import { KINDS, model } from './finds.js';
import { Kit, GOODS, PRICE, USE } from './goods.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), PI = Math.PI, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const at = (x, y, z, r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ')), V(...s));
// kind 1 and 2 scatter flowers, 3 is rows of waves; then ground, flower, heart, and the sash
export const DRESS = { sunny: [1, '#f7bd45', '#fffaf0', '#f2913a', '#fff4dc'], hibiscus: [2, '#e2604f', '#ffe1d2', '#c22f4a', '#ffd9c4'], reef: [3, '#1f8f96', '#8fd6cf', '#fff4dc', '#fff4dc'] };
// the same print in JavaScript, for the one on the hanger
function cloth(x, y, [k, a, b, c]) { if (k === 3) { let v = y / .052 + .16 * Math.sin(x * 62); v -= Math.floor(v); return v < .13 ? c : v < .42 ? b : a; } const s = k === 1 ? .054 : .088; let u = x / s; const w = y / s, j = Math.floor(w); u += .5 * (((j % 2) + 2) % 2); const i = Math.floor(u), f = u - i - .5 - (hash(i + 3, j + 3) - .5) * .22, g = w - j - .5 - (hash(i + 7, j + 7) - .5) * .22, t = Math.atan2(g, f) + hash(i, j) * 6.28, r = Math.hypot(f, g); return r < .42 * (.5 + .5 * Math.abs(Math.cos(t * 2.5))) ? r < .13 ? c : b : a; }
const heart = (s, o = 0) => { const h = new THREE.Shape(), q = (x, y) => [x * s, y * s + o]; h.moveTo(...q(0, -.95)); h.bezierCurveTo(...q(-.35, -.62), ...q(-1.12, -.15), ...q(-1.02, .42)); h.bezierCurveTo(...q(-.92, .98), ...q(-.22, .98), ...q(0, .42)); h.bezierCurveTo(...q(.22, .98), ...q(.92, .98), ...q(1.02, .42)); h.bezierCurveTo(...q(1.12, -.15), ...q(.35, -.62), ...q(0, -.95)); return h; };
const arms = (k, c, y = .004) => { for (const s of [-1, 1]) k.tube([[s * .064, y, -.004], [s * .088, y + .002, -.022], [s * .108, y + .002, -.060], [s * .110, y - .002, -.105]], .0027, c, 20, 6); return k; };
const hat = (k, p, col) => k.add(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 72).scale(1, 1, 1.09), col);
const G = {
  sunhat() { const k = new Kit(), a = C('#ecd199'), b = C('#dcb877'), r = C('#e2604f'), p = []; for (let i = 0; i <= 26; i++) { const u = i / 26; p.push([.212 - u * .088, -.016 * Math.sin((1 - u) * 1.3) + .004 * Math.sin(u * 9)]); } for (let i = 1; i <= 12; i++) p.push([.124 - i * .0006, i * .0045]); for (let i = 1; i <= 14; i++) { const t = i / 14 * PI / 2; p.push([Math.max(.001, .117 * Math.cos(t) ** .62), .054 + .042 * Math.sin(t)]); }
    hat(k, p, v => { const R = Math.hypot(v.x, v.z); if (R > .128) v.y += .006 * Math.sin(Math.atan2(v.x, v.z) * 3 + .8) * (R - .128) / .084; return v.y > .006 && v.y < .030 && R < .127 && R > .1 ? r : Math.sin(R * 1150 + v.y * 900) > .15 ? a : b; }); k.flower(.090, .020, .098, .030, '#fffaf0', '#f2b13a', [0, .74, .2]); return k.done(); },
  bucket() { const k = new Kit(), p = []; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([.172 - u * .046, -.038 + .040 * u ** .8]); } for (let i = 1; i <= 16; i++) p.push([.126 - i * .0008, .002 + i * .0042]); for (let i = 1; i <= 12; i++) p.push([.1132 * (1 - i / 12) + .001, .0695 + .006 * Math.sin(i / 12 * PI / 2)]);
    const D = [2, '#2a9c96', '#fff4dc', '#f2b13a'], w = C('#fff4dc'); hat(k, p.flatMap((q, i) => i && Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .004 ? [[(q[0] + p[i - 1][0]) / 2, (q[1] + p[i - 1][1]) / 2], q] : [q]), v => { const R = Math.hypot(v.x, v.z); return R > .1695 || Math.abs(v.y - .004) < .0022 && R > .12 ? w : C(D[1]); }); for (let i = 0; i < 7; i++) { const t = (i + .15) / 7 * 2 * PI; k.flower(.1215 * Math.sin(t), .036 + (i % 2 ? .008 : -.006), .132 * Math.cos(t), .024, '#fff4dc', '#f2b13a', [-.03, t, i * .7]); } return k.done(); },
  crown() { const k = new Kit(), A = [['#fffaf0', '#f2b13a'], ['#ff8f9c', '#c22f4a'], ['#ffd25a', '#e07a2c'], ['#fffaf0', '#f2b13a'], ['#f4a3c4', '#d1467c']]; k.tube(Array.from({ length: 25 }, (_, i) => [.118 * Math.sin(i / 24 * 2 * PI), 0, .131 * Math.cos(i / 24 * 2 * PI)]), .0055, '#4f8a4a', 60, 6); for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * 2 * PI; k.ball(.005, .020, .011, .124 * Math.sin(t), .004 * Math.sin(i * 2.4), .137 * Math.cos(t), i % 2 ? '#3f8a55' : '#5fa35a', 10, [.9 * (i % 2 ? 1 : -1), t, 0]); } for (let i = 0; i < 13; i++) { const t = i / 13 * 2 * PI, c = A[i * 2 % 5]; k.flower(.126 * Math.sin(t), .005 * Math.sin(i * 1.9), .139 * Math.cos(t), .0245 + .004 * Math.cos(t), c[0], c[1], [-.25, t, i]); } return k.done(); },
  hearts() { const k = new Kit(); for (const s of [-1, 1]) { const m = at(s * .0385, -.002, 0, [0, s * .16, -s * .05]); k.add(new THREE.ExtrudeGeometry(heart(.0295), { depth: .005, bevelEnabled: true, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 2, curveSegments: 14 }), '#f0709a', m); k.add(new THREE.ShapeGeometry(heart(.0232), 14), v => v.y > .006 - v.x * .1 && v.y < .013 - v.x * .1 ? C('#d9688f') : C('#8f2f58'), m.clone().multiply(at(0, 0, .0068))); } k.tube([[-.011, .006, .004], [0, .010, .006], [.011, .006, .004]], .0024, '#f0709a', 10, 6); return arms(k, '#f0709a', .008).done(); },
  rounds() { const k = new Kit(); for (const s of [-1, 1]) { const m = at(s * .0385, -.002, 0, [0, s * .16, 0]); k.add(new THREE.TorusGeometry(.0265, .0038, 10, 40), v => hash(Math.floor(v.x * 210), Math.floor(v.y * 210)) > .62 ? C('#5a3018') : C('#a8642e'), m); k.add(new THREE.CircleGeometry(.0255, 30), v => v.y > .004 + v.x * .2 && v.y < .011 + v.x * .2 ? C('#5f7f6c') : C('#2f4a40'), m.clone().multiply(at(0, 0, .001))); } k.tube([[-.013, .006, .002], [0, .011, .005], [.013, .006, .002]], .0026, '#a8642e', 10, 6); return arms(k, '#a8642e', .004).done(); },
};
// on a hanger: bodice, sash, and a skirt that flares
const hung = key => () => { const D = DRESS[key].map((c, i) => i ? C(c) : c), k = new Kit(), w = C('#c98443');
  const R = y => y < 0 ? [.135 + .17 * (-y / .58) ** 1.15, .055 + .075 * (-y / .58)] : [.135 + .035 * Math.min(1, y / .16) - .03 * Math.max(0, (y - .24) / .1), .055 - .02 * Math.max(0, (y - .2) / .14)]; k.add(new THREE.CylinderGeometry(1, 1, 1, 150, 112, true), v => { const j = Math.round((v.y + .5) * 112), y = -.58 + j * .00825, a = Math.atan2(v.x, v.z), [rx, rz] = R(y), f = y < 0 ? 1 + .09 * (-y / .58) * Math.cos(a * 9) : 1; v.x = Math.sin(a) * rx * f; v.z = Math.cos(a) * rz * f; v.y = y - (j === 112 ? .055 * Math.max(0, 1 - Math.abs(v.x) / .09) : 0); return Math.abs(y) < .02 ? D[4] : cloth(a * .135, 1 + y, D); });
  for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(.052, .060, .13, 40, 18, true), v => cloth(v.x * 1.2, v.y + .3, D), at(s * .178, .262, 0, [0, 0, s * .62], [1, 1, .6])); k.tube([[-.19, .30, 0], [-.08, .345, 0], [0, .365, 0], [.08, .345, 0], [.19, .30, 0]], .009, w, 20, 6).tube([[0, .36, 0], [0, .40, 0], [.022, .425, 0], [.012, .455, 0], [-.018, .447, 0]], .0045, '#8f989a', 18, 6); const g = k.done(); g.translate(0, .62, 0); return g; };
// where each one sits on her head
const OFF = new THREE.Matrix4().makeTranslation(0, -.036, 0);
const PLACE = { clip: at(.098, 1.535, .062, [-.12, .95, -.3]).multiply(OFF), sunhat: at(0, 1.572, -.022, [-.16, 0, .03]), bucket: at(0, 1.580, -.020, [-.07, 0, 0]), crown: at(0, 1.583, -.022, [-.14, 0, 0]), hearts: at(0, 1.489, .116), rounds: at(0, 1.489, .116) };
const LIST = [
  ['sunhat', 'Straw sun hat', 'Wide enough for two. Moon has checked.', 12], ['crown', 'Flower crown', 'Thirteen flowers, all fresh this morning.', 14], ['bucket', 'Hibiscus bucket hat', 'For people who lose hats to the wind.', 12],
  ['hearts', 'Heart sunglasses', 'Everything looks a little pinker.', 9], ['rounds', 'Round sunglasses', 'Very good for pretending to read.', 9],
  ['sunny', 'Plumeria sundress', 'Yellow, with white plumeria all over.', 20], ['hibiscus', 'Hibiscus sundress', 'The color of the sky at six-thirty.', 20], ['reef', 'Ocean sundress', 'Little waves from collar to hem.', 20],
];
export const WEARS = ['clip', ...LIST.map(l => l[0])], HATS = ['sunhat', 'crown', 'bucket'];
// three places to wear something: hair or head, eyes, and a dress
export const slot = k => k in DRESS ? 'dress' : k === 'hearts' || k === 'rounds' ? 'specs' : 'worn';
export const wearing = (d, k) => d[slot(k)] === k;
for (const [k, name, note, price] of LIST) { KINDS[k] = { name, note, g: G[k] ?? hung(k) }; GOODS.push(k); PRICE[k] = price; USE[k] = 'wear'; }
// puts a player's choices on the character
export class Wardrobe {
  constructor(hero) { this.h = hero; this.on = {}; }
  set(d) { this.want = { worn: PLACE[d.worn] ? d.worn : null, specs: PLACE[d.specs] ? d.specs : null, dress: DRESS[d.dress] ? d.dress : null }; }
  update(head) {
    const { h, want } = this, b = h.b; if (!want) return; const wet = b.outfit === 'swim' || b.outfit === 'snorkel';
    for (const s of ['worn', 'specs']) { const k = want[s], o = this.on[s]; if (o?.k !== k) { if (o) b.group.remove(o.m); delete this.on[s]; if (k) { const m = model(k); m.matrixAutoUpdate = false; m.frustumCulled = false; b.group.add(m); this.on[s] = { k, m }; } } const q = this.on[s]; if (q) { q.m.visible = k === 'clip' || !wet && !h.gear; q.m.matrix.copy(head).multiply(PLACE[k]); } }
    const hide = !!want.specs || HATS.includes(want.worn), S = b.sets.shades; if (S && b.look.outfits[b.outfit].includes('shades')) { S.visible = !(hide && !wet); S.userData.off = !S.visible; }
    b.print(wet ? null : DRESS[want.dress]);
  }
}
