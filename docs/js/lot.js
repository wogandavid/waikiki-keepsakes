// A building on the lawn that she can walk up into from the sand: its floor, steps, walls and local coordinates.
import { THREE } from './gpu.js';
import { std } from './mat.js';
export const FS = 2.84; // floor height
export const UP = .15, GO = .36, NS = 9, SW = 2.2; // steps, half width of the steps
const hit = (L, a, b, r) => L.some(q => a > q[0] - r && a < q[1] + r && b > q[2] - r && b < q[3] + r);
export class Lot {
  // solid: furniture. piers: things tall enough to stop the camera as well. Each is [x0, x1, z0, z1]
  lay(S, P, { half = 6, deep = 8.6, solid = [], piers = [] }) { const W = S.world, x = this.x = P.x, z = this.z = W.ezs(x), ry = this.ry = -Math.atan((W.ezs(x + 5) - W.ezs(x - 5)) / 10), G = this.g = new THREE.Group(); Object.assign(this, { S, half, deep, solid, piers, s: Math.sin(ry), c: Math.cos(ry) }); G.position.set(x, 0, z); G.rotation.y = ry; S.scene.add(G);
    const fl = W.floor, bl = W.blocked, big = W.big; W.floor = (x, z) => { const f = this.floor(x, z); return f !== undefined ? f : fl(x, z); }; W.blocked = (x, z, fine) => { const q = this.near(x, z); if (q && q[1] < 3.8 && (hit(solid, q[0], q[1], fine ? .20 : .12) || hit(piers, q[0], q[1], .16))) return true; return bl(x, z, fine); }; W.big = (x, z) => { const q = this.near(x, z); return q && hit(piers, q[0], q[1], .05) ? true : big(x, z); }; return G; }
  near(x, z) { const dx = x - this.x, dz = z - this.z; if (dx * dx + dz * dz > 170) return null; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  at(a, b) { return [this.x + a * this.c + b * this.s, this.z - a * this.s + b * this.c]; }
  // a height, null for a wall, or undefined when it is none of this building's business
  floor(x, z) { const q = this.near(x, z); if (!q) return undefined; const [a, b] = q, A = Math.abs(a), w = this.half; if (b > .3 && A < SW + .02 && b < .3 + NS * GO) { const h = FS - Math.ceil((b - .3) / GO) * UP; return h > this.S.site.bed(x, z) ? h : undefined; } if (A < w - .2 && b <= .3 && b > .2 - this.deep) return FS; if (A < w + .4 && b <= .3 && b > -.4 - this.deep) return null; return undefined; }
  get inside() { const q = this.near(this.S.p.x, this.S.p.z); return !!q && Math.abs(q[0]) < this.half - .1 && q[1] < .1 && q[1] > -this.deep; }
  // steps down to the sand with a low wall each side
  steps(g, a, b, wall, cap) { for (let k = 0; k < NS; k++) g.box(SW * 2, FS - (k + 1) * UP - .6, GO, 0, (FS - (k + 1) * UP + .6) / 2, .3 + GO * (k + .5), k % 2 ? a : b); for (const s of [-1, 1]) g.box(.36, 1.3, 1.7, s * (SW + .18), FS - .35, 1.1, wall).box(.36, 1.2, 1.7, s * (SW + .18), FS - 1.25, 2.75, wall).box(.46, .10, 1.8, s * (SW + .18), FS + .33, 1.1, cap).box(.46, .10, 1.8, s * (SW + .18), FS - .62, 2.75, cap); }
  paint(w, h, W, H, draw) { const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const go = () => { k.clearRect(0, 0, W, H); draw(k); t.needsUpdate = true; }; go(); document.fonts?.load?.('600 60px Mali').then(go, () => { }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, .8, { map: t, alphaTest: .5, defines: { RAW: 1 } })); this.g.add(m); return m; }
}
