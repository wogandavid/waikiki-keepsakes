// David: waits at the catamaran (or the canoe, or the cafe), comes along when asked, and joins in with whatever is going on.
import { THREE } from './gpu.js';
import { Hero } from './hero.js';
import { PAL } from './folk.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI, R = Math.random;
const GX = 1.25, BENCH = [-3.14, -3.10], VOICE = 185; // the boat's steps; his end of the bench at the cafe
const WAIT = { // where he waits when nobody has asked him along
  cat: { at: S => S.cruise.at(GX - 1.75, 8.9), to: S => S.cruise.at(GX + .6, 15), hi: ['There you are! Going sailing?', 'The boat’s ready when you are.'] },
  canoe: { at: S => S.canoe.at(-1.75, 1.5), to: S => S.canoe.at(-7, -1), hi: ['Room for one more? I can paddle.', 'Beat you here. Canoe?'] },
  cafe: { at: S => S.cafe.at(...BENCH), sit: 1, hi: ['Over here! I saved you a seat.', 'Beat you here. Hungry?'] },
};
const LINES = {
  echo: ['Ha! Do it again.', 'I think it likes you.'], stairs: ['How many was that?', 'Who counted these?'], out: ['Oh good. More stairs.'], top: ['We made it!'], trail: ['Moon’s not even breathing hard.', 'Is it coffee time yet?', 'You can see the whole crater from here.', 'I’ve got snacks at the top. Maybe.'],
  come: ['Sure, let’s go.', 'I thought you’d never ask.', 'Lead the way.'], stay: ['Okay. I’ll be around.', 'See you in a bit.'], five: ['Yes!', 'Nice one.', 'Up top!'],
  up: ['She’s moving!', 'Look at that sail.'], sail: ['Look, Diamond Head.', 'This is the life.', 'Moon loves the wind.', 'Best seat on the island.'], sun: ['Here it comes. Watch the water.'], net: ['Okay, this was a good idea.'],
  row: ['My arms! Keep going!', 'Are we in time? I think we’re in time.'], wave: ['Whoooa!'], cook: ['I can smell the garlic from here.'], eat: ['Save me one?', 'That good, huh?'], hula: ['I have two left feet.', 'Wait, which way?'], gaze: ['So many of them.'], swim: ['I’ll stay dry. Go on!'], back: ['How was the water?'], walk: ['Nice day for it.', 'Want to sail later?', 'I could go for some shrimp.', 'Moon’s got a plan, I think.'],
};
export class Pal extends Hero {
  constructor(S, data) {
    super({ p: { x: 0, z: 0, v: { x: 0, y: 0 } }, scene: S.scene, light: S.light }, data, PAL); Object.assign(this, { G: S, p: this.S.p, name: 'David', high: 1.9, mode: 'wait', spot: 'cat', with: false, path: null, crumbs: [], side: -1, said: {}, quiet: 0, chat: 30, look2: 0, stuck: 0, l: null, hail: 0, seatK: 0, t: 0, solid: true, eve: 0 });
    const W = S.world, bl = W.blocked; W.blocked = (x, z, f) => bl(x, z, f) || !this.me && this.solid && !S.cruise.aboard && Math.hypot(x - this.p.x, z - this.p.z) < .42 && Math.hypot(S.p.x - this.p.x, S.p.z - this.p.z) > .40; this.home('cat');
  }
  get d() { return Math.hypot(this.G.p.x - this.p.x, this.G.p.z - this.p.z); }
  // in the way on deck, where the sand's rules don't apply
  blocks(x, z) { return this.mode === 'sail' && !this.path && Math.hypot(x - this.p.x, z - this.p.z) < .42 && this.d > .40; }
  ground(x, z) { return this.G.world.floor(x, z) ?? this.G.site.bed(x, z) + .014; }
  put(x, z, face) { this.p.x = x; this.p.z = z; if (face != null) this.face = face; this.y = this.ground(x, z); this.v = 0; this.path = null; this.stuck = 0; this.rx = this.rz = 0; }
  say(k, T = 3) { const a = LINES[k] ?? [k], i = this.said[k] = (this.said[k] ?? -1) + 1; this.tell(a[i % a.length], T); }
  tell(s, T = 3) { this.G.react.speak(this, s, T, VOICE); this.quiet = this.t + 9; this.smile = T; }
  // once in a while, never on top of something else
  once(k, key = k) { if (this.did === key || this.t < this.quiet) return; this.did = key; this.say(k); }
  home(k) { const w = WAIT[k], [x, z] = w.at(this.G); this.mode = 'wait'; this.spot = k; this.with = false; this.hail = 0; const q = w.sit ? null : w.to(this.G); this.put(x, z, w.sit ? this.G.cafe.ry : Math.atan2(q[0] - x, q[1] - z)); this.seatK = w.sit ? 1 : 0; }
  // can the player see this spot?
  seen(x, z) { const c = this.G.cam, q = V(x, this.ground(x, z) + .9, z).project(c); return q.z < 1 && Math.abs(q.x) < 1.15 && Math.abs(q.y) < 1.3; }
  reset() { this.did = null; this.l = null; this.home('cat'); }
  come() { this.with = true; this.say('come'); this.mode = 'with'; this.crumbs = []; this.chat = this.t + 40; this.solid = false; if (this.seatK) this.rise(); this.G.play.goal(); }
  stay() { this.with = false; this.say('stay'); this.mode = 'wait'; this.spot = null; this.path = null; }
  // ------------------------------------------------------------ what the buttons offer next to him
  acts(a) {
    const { G } = this, P = G.p; if (a.length > 1 || G.hero.swim || this.path || this.d > 1.9 || this.mode !== 'with' && this.mode !== 'wait') return; const to = Math.atan2(this.p.x - P.x, this.p.z - P.z), facing = Math.abs(wrap(to - P.face)) < .6;
    if (G.hike.on) { if (facing && G.play.stillT > .25 && this.d < 1.75) a.push(['High five', () => this.five()]); } else if (!this.with) { if (!(this.spot === 'cafe' && G.cafe.st !== 'none')) a.push(['Ask David along', () => this.come(), true]); } else if (facing && G.play.stillT > .25 && this.d < 1.75) { a.push(['High five', () => this.five()]); if (a.length < 2) a.push(['See you later', () => this.stay()]); }
  }
  five() {
    const { G } = this, P = G.p, H = G.hero, play = G.play, c = Math.atan2(this.p.x - P.x, this.p.z - P.z); P.v.set(0, 0); this.mode = 'five'; this.path = null;
    play.busy = { t: 0, pose: 'idle', f: b => { // right hand to right hand, so they stand a little to one side of each other
      const s = Math.sin(c), k = Math.cos(c), x = P.x + s * .90 - k * .20, z = P.z + k * .90 + s * .20; this.v = Math.hypot(x - this.p.x, z - this.p.z) > .05 ? .7 : 0; this.p.x = ease(this.p.x, x, play.dt_, 6); this.p.z = ease(this.p.z, z, play.dt_, 6); P.face = H.face = wrap(P.face + wrap(c - P.face) * .2); this.face = wrap(this.face + wrap(c + PI - this.face) * .2);
      if (b.t > .55 && !b.a) { b.a = 1; b.pose = 'reach'; this.set('reach', .25); } if (b.t > 1.05 && !b.c) { b.c = 1; G.sound.burst('dig'); G.sound.notes([[12, 0], [16, .07], [19, .14]], .12); play.glints.burst(P.x + s * .45 - k * .10, H.y + 1.72, P.z + k * .45 + s * .10, [1.5, 1.25, .55], 16, .25, .12); H.smile = 2; this.say('five', 1.8); } if (b.t > 1.9) { play.busy = null; this.mode = 'with'; } } };
  }
  // ------------------------------------------------------------ getting about
  // one step toward (x, z), round whatever is in the way; free: no looking where he's going
  step(x, z, v, dt, free, pace = 0) {
    const { G, p } = this, D = G.dog, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .04) { this.v = ease(this.v, 0, dt, 10); return d; } let a = Math.atan2(dx, dz); const h = G.p;
    if (!free) { this.me = 1; const open = (b, r) => { const X = p.x + Math.sin(b) * r, Z = p.z + Math.cos(b) * r; return D.ok(X, Z) && !G.world.beach.P.touch(X, Z) && (Math.hypot(X - h.x, Z - h.z) > Math.min(.55, this.d)); }, ok = b => open(b, .25) && (d < .6 || open(b, .6)); if (!ok(a)) { let f = null; for (let k = 1; k < 8 && f === null; k++) for (const s of [this.turn ?? 1, -(this.turn ?? 1)]) if (f === null && ok(a + s * k * .38)) { f = a + s * k * .38; this.turn = s; } if (f !== null) a = f; else if (d > .5) v = 0; } this.me = 0; }
    this.v = ease(this.v, Math.min(v, Math.max(pace, .3 + d * 2.4)), dt, 7); const t = wrap(a - this.face); this.face = wrap(this.face + t * (1 - Math.exp(-dt * 9))); const k = Math.min(d, this.v * dt) * (Math.abs(t) > 1.2 ? .35 : 1); p.x += Math.sin(a) * k; p.z += Math.cos(a) * k; return d;
  }
  // a list of points, each a function because decks move
  walk(path, v, done) { this.path = { q: path, v, done, t: 0 }; }
  along(dt) { const A = this.path, q = A.q[0](); A.t += dt; const d = this.step(q[0], q[1], A.v, dt, true); if (A.t > 7) { [this.p.x, this.p.z] = q; } if (d < .15 || A.t > 7) { A.q.shift(); A.t = 0; if (!A.q.length) { this.path = null; A.done?.(); } } }
  turnTo(x, z, dt, k = 5) { this.v = ease(this.v, 0, dt, 9); this.face = wrap(this.face + wrap(Math.atan2(x - this.p.x, z - this.p.z) - this.face) * (1 - Math.exp(-dt * k))); }
  // ------------------------------------------------------------ on the sand and the terraces, a step to one side of you
  follow(dt) {
    const { G, p } = this, P = G.p, H = G.hero, D = G.dog, W = G.world, play = G.play, wet = H.swim || H.deep > .45 || play.dive, C = this.crumbs, L = C[C.length - 1]; if (!wet && !G.shop.inside && (!L || Math.hypot(P.x - L[0], P.z - L[1]) > .5)) { C.push([P.x, P.z]); if (C.length > 120) C.shift(); }
    const pv = Math.hypot(P.v.x, P.v.y), d = this.d; let x, z, rest = null;
    if (play.photo?.self && !wet && !play.seated && d < 9) { const s = Math.sin(P.face), c = Math.cos(P.face); x = P.x + c * .52 - s * .46; z = P.z - s * .52 - c * .46; if (Math.hypot(x - p.x, z - p.z) < .12 || this.pic) { this.pic = 1; this.v = 0; p.x = ease(p.x, x, dt, 8); p.z = ease(p.z, z, dt, 8); this.face = wrap(this.face + wrap(P.face - this.face) * Math.min(1, dt * 7)); this.set('shot'); return; } this.step(x, z, 2.4, dt, true); return; } this.pic = 0;
    if (G.hike.narrow) { this.rest = this.via = null; this.trail(dt, pv); this.talk(d); return; }
    if (wet) { if (!this.shore || Math.abs(this.shore[0] - P.x) > 7) { const X = P.x + 1.7; this.shore = D.spot(X, G.site.shoreZ(X) - 2.2) ?? [p.x, p.z]; if (!this.dry) { this.dry = 1; if (d < 25) this.say('swim'); } } [x, z] = this.shore; rest = [P.x, P.z]; if (d > 22 && !this.seen(p.x, p.z) && !this.seen(x, z)) this.put(x, z); }
    else if (G.shop.inside) { [x, z] = C[Math.max(0, C.length - 3)] ?? [p.x, p.z]; rest = [P.x, P.z]; }
    else { if (this.dry) { this.dry = 0; this.shore = null; if (d < 12) this.say('back'); } const f = pv > .3 ? Math.atan2(P.v.x, P.v.y) : P.face, s = Math.sin(f), c = Math.cos(f); { const l = (D.x - P.x) * c - (D.z - P.z) * s; if (Math.abs(l) > .5 && pv > .3 && Math.sign(l) === this.side && (this.flipT = (this.flipT ?? 0) + dt) > 2) { this.side *= -1; this.flipT = 0; } } const a = pv > .3 ? .95 : 1.05, b = .25 + .10 * Math.max(0, pv - 1.8); if (pv > .3 || !this.rest || Math.hypot(this.rest[0] - P.x, this.rest[1] - P.z) > 2.6) { const q = D.near(P.x + c * this.side * a + s * b, P.z - s * this.side * a + c * b); this.rest = q; } [x, z] = this.rest ?? [p.x, p.z]; rest = [P.x, P.z];
      { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), dx = p.x - P.x, dz = p.z - P.z, l = dx * c - dz * s, b = dx * s + dz * c; if (b > .2 && Math.abs(l) < .55 && !play.photo) { const k = l < 0 ? -1 : 1, q = D.near(P.x + c * k * 1.1, P.z - s * k * 1.1); if (q) [x, z] = this.rest = q; } } } // never between you and the view
    const D1 = Math.hypot(x - p.x, z - p.z); this.me = 1; this.see = (this.see ?? 0) - dt; if (this.see <= 0) { this.see = .2; this.via = null; if (!wet && D1 > .8 && !D.clear(p.x, p.z, x, z)) for (let i = C.length - 1; i >= 0 && !this.via; i--) if (Math.hypot(C[i][0] - p.x, C[i][1] - p.z) > .4 && D.clear(p.x, p.z, ...C[i])) this.via = C[i]; } this.me = 0;
    const going = this.v > .1; if (D1 > (going ? .12 : .42)) { const [X, Z] = this.via ?? [x, z], x0 = p.x, z0 = p.z; this.step(X, Z, clamp(pv * .95 + D1 * 1.1, .6, Math.max(4, pv * 1.25)), dt, false, pv * 1.25); this.stuck = Math.hypot(p.x - x0, p.z - z0) < .2 * dt ? this.stuck + dt : Math.max(0, this.stuck - dt * .5); } else { this.stuck = 0; if (rest && pv < .3) this.turnTo(...rest, dt, 4); else this.v = ease(this.v, pv < .3 ? 0 : pv, dt, 6); }
    // left behind: catch up while nobody is looking
    if ((d > 16 || this.stuck > 1.5 && d > 2.2) && !wet) { for (let i = C.length - 1; i >= 0; i--) { const r = Math.hypot(C[i][0] - P.x, C[i][1] - P.z); if (r < 2.2) continue; if (r > 14) break; if (!this.seen(...C[i]) && (d > 16 || !this.seen(p.x, p.z))) { this.put(...C[i]); break; } } if (d > 60) { const c = D.near(P.x + 1, P.z + .5); if (c) this.put(...c); } }
    if (!wet) this.talk(d);
  }
  talk(d) { const { play, hike } = this.G; if (this.t > this.chat && this.t > this.quiet && d < 4 && !play.busy && !play.photo) { this.chat = this.t + 60 + R() * 50; this.say(hike.on ? 'trail' : 'walk'); } }
  // on the crater trail there is only room for two: he keeps to the other side of the path, and if you want his side he drops back and changes over behind you
  trail(dt, pv) {
    const { G, p } = this, H = G.hike, P = G.p, [s, l] = H.off(p.x, p.z), w = H.room(H.s), a = H.dir, lag = (s - H.s) * a, over = l * H.side < .3, L = over && lag > -.75 ? clamp(l, -w, w) : H.side * w, to = H.s + a * (over ? -1.1 : .7); if (this.d > 12) { this.put(...H.spot(H.s - a * 2.5, H.side * w)); return; }
    const [x, z] = H.spot(s + clamp(to - s, -1.6, 1.6), L), D1 = Math.hypot(x - p.x, z - p.z); this.stuck = 0; if (D1 > (this.v > .1 ? .1 : over ? .2 : .42)) { const v = clamp(pv > .3 ? pv + (to - s) * a * 1.6 : D1 * 1.4, .5, 8); this.step(x, z, v, dt, true, pv > .3 ? v : 0); } else if (pv < .3) this.turnTo(P.x, P.z, dt, 4); else this.v = ease(this.v, pv, dt, 6);
  }
  // ------------------------------------------------------------ waiting where the next thing is
  wait(dt) {
    const { G, p } = this, P = G.p, d = this.d, w = WAIT[this.spot]; this.solid = !this.seatK && this.v < .05; if (w?.sit) { this.bench(); } else if (d < 9) this.turnTo(P.x, P.z, dt, 3); else if (w) { const q = w.to(G); this.turnTo(...q, dt, 2); }
    if (w && d < 13 && !this.hail && !G.play.title && !G.still) { this.hail = 1; this.waveT = 2.6; } if (w && d < (w.sit ? 7 : 5) && this.hail === 1 && this.t > this.quiet) { this.hail = 2; this.tell(w.hi[this.met && !w.sit && this.spot !== 'cat' || w.sit && this.met ? 1 : this.spot === 'cat' && this.met ? 1 : 0], 3.6); this.met = 1; if (this.spot === 'cat') G.cruise.asked = Math.max(G.cruise.asked ?? 0, G.cruise.t + 8); } if (d > 30) this.hail = 0;
    // he moves on while nobody is looking, to whichever place you are walking toward
    this.hop = (this.hop ?? 0) - dt; if (this.hop > 0 || d < 45 && (d < 20 || this.seen(p.x, p.z))) return; this.hop = 1; let b = null, bd = 1e9; for (const k in WAIT) { const q = WAIT[k].at(G), r = Math.hypot(q[0] - P.x, q[1] - P.z); if (r < bd) { bd = r; b = k; } } if (bd > 70) b = this.spot ?? 'cat'; if (b === this.spot) return; const q = WAIT[b].at(G); if (bd > 20 || bd > 6 && !this.seen(...q)) this.home(b);
  }
  // ------------------------------------------------------------ the cafe bench
  sitAt() { const { G } = this, c = G.cafe; this.walk([() => c.at(-2.2, -4.15), () => c.at(BENCH[0], -3.95)], 1.5, () => { this.seatK = .01; }); this.mode = 'seat'; }
  bench() { const c = this.G.cafe, [x, z] = c.at(...BENCH); this.p.x = x; this.p.z = z; this.v = 0; this.face = wrap(this.face + wrap(c.ry - this.face) * .2); this.set('sit'); }
  rise() { const c = this.G.cafe; this.seatK = 0; [this.p.x, this.p.z] = c.at(BENCH[0], -3.90); this.walk([() => c.at(-2.2, -4.1)], 1.3); }
  seat(dt) { const { G } = this, c = G.cafe, { p } = this; if (!this.seatK) { if (!this.path) this.mode = 'with'; return; } if (this.seatK < 1) { this.seatK = Math.min(1, this.seatK + dt * 2); const [x, z] = c.at(...BENCH); p.x = ease(p.x, x, dt, 7); p.z = ease(p.z, z, dt, 7); this.face = wrap(this.face + wrap(c.ry - this.face) * Math.min(1, dt * 8)); this.set('sit'); } else this.bench(); if (c.sat && c.left > 0 && c.left < 6) this.once('eat', 'eat' + c.t0); if (!c.sat && (c.st === 'none' || this.d > 9)) { this.mode = 'with'; this.rise(); } }
  // ------------------------------------------------------------ the boat: up the steps after Moon, a place by the rail, down again at the end
  get boarding() { return this.mode === 'sail' && !!this.path; }
  boat(dt) {
    const { G, p } = this, B = G.cruise, P = G.p, at = (a, b) => () => B.at(a, b), ph = B.phase;
    if (this.mode !== 'sail') { this.mode = 'sail'; this.solid = false; this.late = 1.3; this.off_ = 0; this.was = this.with; if (this.seatK) this.seatK = 0; if (this.d > 14) this.put(...B.at(GX - 1.75, 8.9)); this.path = null; this.look2 = 0; this.walk([at(GX - .5, 8.6), at(GX, 7.25), at(GX, 5.1), at(GX, 3.9), at(1.62, 2.35)], 1.5); }
    if (this.late > 0) { this.late -= dt; this.turnTo(P.x, P.z, dt); return; } if (ph === 'off' && !this.off_) { this.off_ = 1; this.late = 1.2; this.walk([at(GX, 3.9), at(GX, 5.1), at(GX, 7.2), at(GX - 1.2, 8.6), at(GX - 1.75, 8.9)], 1.5); } if (this.path) return this.along(dt);
    const [a, b] = B.loc(P.x, P.z), [x, z] = B.loc(p.x, p.z), go = (X, Z, v = 1.1) => this.step(...B.at(X, Z), v, dt, true); let X = 1.62, Z = 2.35, st = null, f = .35;
    if (B.lie >= 0) { const moon = B.loc(G.dog.x, G.dog.z), s = Math.abs(moon[0] - a) < .2 ? (a > 0 ? -1 : 1) : moon[0] > a ? -1 : 1; X = clamp(a + s * .74, -1.95, 1.95); if (Math.abs(X - a) < .6) X = clamp(a - s * .74, -1.95, 1.95); Z = clamp(b, 3.6, 4.5); f = 0; st = 'lie'; if (B.lie > 4) this.once('net'); }
    else if (G.play.photo?.self) { const s = Math.sin(P.face), c = Math.cos(P.face), q = B.loc(P.x + c * .52 - s * .46, P.z - s * .52 - c * .46); if (B.deckAt(...q) !== null) { [X, Z] = q; st = 'shot'; f = P.face - B.ry; } }
    const near = Math.hypot(X - x, Z - z), still = st && this.state === st; if (near > (this.v > .05 ? .10 : .3) && !(still && near < .3)) { go(X, Z, st ? 1.9 : 1.1); return; } this.v = 0; if (st) { const q = B.at(X, Z); p.x = ease(p.x, q[0], dt, 5); p.z = ease(p.z, q[1], dt, 5); }
    { const me = !st && this.d < 1.6 && Math.sin(this.t * .2) > -.3, to = me ? Math.atan2(P.x - p.x, P.z - p.z) : B.ry + f; this.face = wrap(this.face + wrap(to - this.face) * (1 - Math.exp(-dt * 3))); } if (st) this.set(st);
    if (B.up > .5 && B.up < .99) this.once('up'); if (ph === 'sail' && B.up > .99 && !G.play.busy) { const late = G.clock.mins < 2.5; if (late) this.once('sun'); else if (this.t > this.look2 && this.t > this.quiet && B.pt > 12) { this.look2 = this.t + 34; this.say('sail'); } }
  }
  // ------------------------------------------------------------ each frame, after the player and Moon
  update(dt, t) {
    this.t = t; const { G, p } = this, B = G.cruise, K = G.canoe, E = G.evening, P = G.p, play = G.play, x0 = p.x, z0 = p.z; if (dt <= 0) { super.update(dt, t); return; } if (this.mode !== 'wait') this.solid = false; /* only in the way while he stands waiting */ this.rx = this.rz = 0; this.glance = null; let pose = null;
    if (this.l) { [p.x, p.z] = B.at(this.l[0], this.l[1]); this.face = wrap(B.ry + this.l[2]); } const s0 = this.state;
    // the evening starts behind a curtain, so he can simply be there
    const out = G.hike.on ? 2 : E.on ? 1 : 0; if (out !== this.eve) { if (out || this.eve === 2) { this.with = true; this.mode = 'with'; this.seatK = 0; this.crumbs = []; const q = G.dog.near(P.x - 1.3, P.z + .3) ?? [P.x, P.z]; this.put(...q, P.face); this.rest = q; } this.eve = out; }
    if (B.aboard) this.boat(dt);
    else if (this.mode === 'sail') { this.l = null; if (this.was) { this.mode = 'with'; this.with = true; this.crumbs = []; } else { this.mode = 'wait'; this.spot = 'cat'; this.hail = 2; } }
    else if (K.aboard) { if (this.mode !== 'row' && (this.with || this.mode === 'wait' && this.spot === 'canoe')) { this.was = this.with; this.mode = 'row'; this.seatK = 0; this.path = null; K.crew[1].off = true; this.in_ = t; } if (this.mode === 'row') { const q = K.crew[1]; p.x = q.x; p.z = q.z; this.y = q.y; this.rx = q.rx; this.rz = q.rz; this.face = q.ry; this.v = 0; this.row = [K.ph, K.flip, K.k, K.up]; pose = 'row'; if (K.phase === 'ride') this.once('wave', 'w' + this.in_); else if (K.pad && K.n > 3) this.once('row', 'r' + this.in_); } }
    else if (this.mode === 'row') { K.crew[1].off = false; this.put(...K.at(-1.9, -.6), K.out + PI); if (this.was) { this.mode = 'with'; this.with = true; this.crumbs = []; } else { this.mode = 'wait'; this.spot = 'canoe'; this.hail = 2; } }
    else if (this.mode === 'five') pose = this.state === 'reach' ? 'reach' : null;
    else if (this.path) { this.along(dt); }
    else if (this.mode === 'seat') this.seat(dt);
    else if (this.mode === 'with') {
      if (E.dance) { const [x, z] = [G.places.evening[0] - 1.05, G.places.evening[1] - .65]; if (Math.hypot(x - p.x, z - p.z) > .1 && !this.dancing) this.step(x, z, 1.6, dt, true); else { this.dancing = 1; this.v = 0; this.face = wrap(this.face + wrap(PI - this.face) * Math.min(1, dt * 6)); this.lag_ = ease(this.lag_ ?? 0, E.dance.s, dt, 1.6); this.hula = [this.lag_, Math.sin(t * 2.3 - .8)]; pose = 'hula'; if (E.dance.n > 2) this.once('hula', 'h' + (E.dance.id ??= t)); } }
      else if (E.gaze) { this.dancing = 0; const x = P.x - .85, z = P.z + .05; if (Math.hypot(x - p.x, z - p.z) > .12 && !this.lying) this.step(x, z, 2.6, dt, true); else { this.lying = 1; this.v = 0; this.face = wrap(this.face - this.face * Math.min(1, dt * 6)); pose = 'gaze'; if (E.gaze.t > 9) this.once('gaze', 'g' + (E.gaze.id ??= t)); } }
      else { this.dancing = this.lying = 0; const c = G.cafe; if (c.inside && (c.st === 'cook' || c.st === 'ready' && c.left > 0)) { if (c.st === 'cook') this.say('cook'); this.sitAt(); } else this.follow(dt); }
    } else this.wait(dt);
    const on = B.aboard; if (this.mode !== 'row') { const g = this.ground(p.x, p.z); this.y = on && !this.path || Math.abs(g - this.y) > .8 ? g : ease(this.y, g, dt, 14); } this.l = on ? [...B.loc(p.x, p.z), wrap(this.face - B.ry)] : null;
    // what his body is doing
    if (pose) this.set(pose, .4); else if (this.state === s0 || this.v > .1) { const keep = this.v < .1 && (this.seatK > 0 || this.pic && this.mode === 'with' || this.state === 'lie' && B.lie >= 0 || this.state === 'shot' && play.photo?.self); if (!keep) this.set(this.v > .1 ? 'move' : 'idle', .3); }
    if (this.state === 'move') { const a = this.ph, v = this.v; this.ph = (this.ph + v * dt / (2 * this.stride)) % 1; if (this.ph < a) this.print(1); else if (a < .5 && this.ph >= .5) this.print(-1); }
    { const bare = on && !this.path || this.mode === 'row' ? 'bare' : 'day'; if (this.b.outfit !== bare) this.b.wear(bare); } const near = this.d < 7 && !play.dive; this.look = near && this.state !== 'lie' && this.state !== 'gaze' ? play.photo ? G.cam.position : this.d > .9 || play.seated ? V(P.x, G.hero.y + (G.hero.state === 'crouch' ? .9 : 1.45), P.z) : null : null; if (play.photo && near) this.smile = Math.max(this.smile, .2);
    super.update(dt, t); const c = G.cam.position, D = Math.hypot(c.x - p.x, c.z - p.z); this.b.group.visible = this.d < 140 && !(D < .62 && Math.abs(c.y - this.y - 1) < 1.1) && !play.title;
    { // between the camera and you he turns see-through
      const X = P.x - c.x, Z = P.z - c.z, L = Math.hypot(X, Z) || 1, f = ((p.x - c.x) * X + (p.z - c.z) * Z) / L, l = Math.abs((p.x - c.x) * Z - (p.z - c.z) * X) / L, hide = !play.photo && !play.title && !play.busy && f > 0 && f < L - .12 && l < .2 + .36 * f / L; this.b.thin.value = ease(this.b.thin.value, hide ? .8 : 0, dt, 9); }
  }
  print(side) { const { G, p } = this; if (G.world.floor(p.x, p.z) !== null || this.d > 30) return; const a = this.face, r = this.stride * .5, x = p.x + Math.cos(a) * .085 * side + Math.sin(a) * r, z = p.z - Math.sin(a) * .085 * side + Math.cos(a) * r; G.sand.foot(x, z, a, .034, side, 1.34); }
  // a kneel for the camera, one hand up
  pose(t) { if (this.state !== 'shot') return super.pose(t); const w = Math.sin(t * 7); return { hip: [0, -.40, -.05], hipR: [.08, 0, 0], spine: [.04, 0, .03], chest: [0, 0, 0], head: [-.04 + this.lp * .5, this.ly * .5, -.10], legL: { to: [.13, .082, .22], pole: [.3, .1, 1] }, legR: { to: [-.11, .13, -.28], pole: [-.3, -.25, 1] }, footL: [0, .1, 0], footR: [.85, 0, 0], armL: { to: [.36 + .03 * w, 1.10, .16], pole: [1, -.8, -.1] }, handL: [0, 0, .35 * w], armR: { to: [-.14, .52, .26], pole: [-.8, 0, -.5] } }; }
  // a selfie with him in it
  judge(play, hit) { if (this.d > 4 || !play.photo.self) return; const q = play.seen(this.p.x, this.y + (this.state === 'sit' ? 1.05 : 1.1), this.p.z); if (play.inside(q, .9) && q.d > .6 && !(this.G.cruise.aboard && !this.G.cruise.open(V(this.p.x, this.y + 1.1, this.p.z)))) hit.push('ph_pal'); }
}
