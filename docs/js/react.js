// Walk into someone and they notice: a start, a wave or a laugh, a few words. Neighbours join in, and Moon comes to make friends.
import { THREE } from './gpu.js';
const R = Math.random, PI = Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const POST = { knees: 'sit', lean: 'sit', cross: 'sit', prone: 'sit', supine: 'sit', elbows: 'sit', chair: 'chair', seat: 'seat' };
const LINES = {
  sit: ['Oh! Aloha!', 'Whoa! Hi there.', 'I’m still cooking on this side.', 'You found my foot.', 'Is it five o’clock already?', 'Thanks for the shade.', 'Five more minutes…', 'Sand. So much sand.', 'The water’s that way.', 'I was having the best nap.', 'Was that an earthquake?'],
  stand: ['Oh! Aloha!', 'Ha, no worries.', 'Nice moves.', 'After you.', 'Busy beach today.', 'Whoops, my fault.'],
  sea: ['Splash!', 'Oh! Hi!', 'The water’s so nice today.', 'Watch out for the big one!'],
  two: ['You again!', 'We have to stop meeting like this.', 'There’s a whole beach, you know.', 'Okay, that one was on purpose.'],
  many: ['You owe me a shave ice.', 'I’m moving my towel.', 'Bring snacks next time.', 'Should we just be friends?'],
  near: ['Ha!', 'Hehe.', 'Every time.', 'Told you this was a good spot.'],
  dog: ['Who’s this little cloud?', 'Hello, puppy!', 'Okay, the dog can stay.', 'Best day ever.'],
  me: ['Oops! Sorry!', 'So sorry!', 'Eek, sorry!', 'Excuse me!'],
};
const deck = {}, say = k => { const d = deck[k] ??= []; if (!d.length) d.push(...LINES[k].map(s => [R(), s]).sort((a, b) => a[0] - b[0]).map(q => q[1])); return d.pop(); };

export class React {
  constructor(S) { this.S = S; this.on = []; this.P = S.world.beach.P; this.el = document.getElementById('bubs'); this.free = []; this.v = new THREE.Vector3(); this.next = 0; }
  // the person in the way, if she is heading into one
  who(x, z, dx, dz) { let b = null, bd = 9; for (const q of this.P.items) { if (q.off) continue; const ax = q.x - x, az = q.z - z; if (ax * ax + az * az > 2.2) continue; const d = this.P.solid(q) ? this.P.gap(q, x, z) - .10 : Math.hypot(ax, az) - .50; if (d < .06 && d < bd && (this.P.solid(q) || ax * dx + az * dz > .2 * Math.hypot(ax, az))) { b = q; bd = d; } } return b; }
  bump(q, t, run) {
    const { S } = this, me = S.play, H = S.hero; if (q.re || t < (q.calm ?? 0) || t < this.next) return false; this.next = t + 1.6; const n = q.hits = (q.hits ?? 0) + 1, post = POST[q.pose] ?? 'stand', sea = q.bed != null && q.pose !== 'prone', dir = Math.atan2(q.x - S.p.x, q.z - S.p.z);
    this.start(q, post, n > 2 ? (R() < .6 ? 'huff' : 'lol') : n > 1 || R() < .3 ? 'lol' : 'hi', say(n > 2 ? 'many' : n > 1 ? 'two' : sea ? 'sea' : post === 'sit' || post === 'chair' ? 'sit' : 'stand'), 0, true);
    let k = 0; for (const o of this.P.items) if (o !== q && !o.re && !o.off && this.P.solid(o) && Math.hypot(o.x - q.x, o.z - q.z) < 2.3 && k < 2) { k++; this.start(o, POST[o.pose] ?? 'stand', 'lol', k < 2 && R() < .7 ? say('near') : '', .75 + k * .3, false); }
    const y = S.world.floor(S.p.x, S.p.z) ?? S.site.bed(S.p.x, S.p.z), wet = H.swim || H.deep > .15, G = me.glints, hx = S.p.x + Math.sin(dir) * .4, hz = S.p.z + Math.cos(dir) * .4; for (let i = 0; i < 16; i++) { const a = R() * 6.28, v = .5 + R() * 1.1; G.add(hx, (wet ? me.sy : y) + .06, hz, wet ? [1.2, 1.35, 1.4] : [.80, .62, .40], .10 + R() * .08, .55 + R() * .3, Math.cos(a) * v, 1.1 + R() * 1.3, Math.sin(a) * v, 4.5); } for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; G.add(hx, y + .8, hz, [1.5, 1.2, .5], .15, .5, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); }
    S.sound.burst(wet ? 'splash' : 'dig'); S.sound.notes([[-5, 0], [7, .07], [3, .16]], .12); if (!me.photo && !H.swim) me.oops(dir, run && !wet, say('me')); this.moon(q); return true;
  }
  start(q, post, g, line, wait, first) { this.on.push(q.re = { q, post, g, line, t: -wait, T: first ? 3.7 : 2.7, first, pitch: q.t < 4 ? 300 + q.ph * 80 : 165 + q.ph * 50 }); }
  // Moon trots over to say hello
  moon(q) { const { S } = this, D = S.dog; if (S.pose || S.scent || S.hero.swim || S.play.away || S.cafe.sat || D.pet > 0 || Math.hypot(D.x - q.x, D.z - q.z) > 9) return; const a0 = Math.atan2(D.x - q.x, D.z - q.z); for (const r of [.95, 1.3, 1.7, 2.1]) for (let i = 0; i < 9; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .45, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (D.free(x, z)) { this.visit = { q, at: S.pose = [x, z], t: 0 }; S.poseAt = { x: q.x, z: q.z }; return; } } }
  update(dt, t) {
    const { S, P } = this, D = S.dog, pi = P.pi; if (this.visit) { const v = this.visit; v.t += dt; if (S.pose !== v.at) this.visit = null; else { if (!v.in && (!v.q.re || v.q.re.t > 2.5) && Math.hypot(D.x - v.at[0], D.z - v.at[1]) < .3) { v.in = v.t; const r = v.q.re; if (r) { r.T = Math.max(r.T, r.t + 2.8); r.g = 'hi'; this.speak(v.q, say('dog'), 2.4, r.pitch); } D.wagA = 1; } if (v.in && R() < dt * 5) S.play.glints.add(v.q.x + (R() - .5) * .5, v.q.y + .9 + R() * .3, v.q.z + (R() - .5) * .5, [1.4, .55, .5], .12, 1.1, 0, .35, 0); if (v.t > 7 || v.in && v.t - v.in > 2.9) { S.pose = null; D.goal = null; this.visit = null; } } }
    for (const r of [...this.on]) {
      const q = r.q, t0 = r.t; r.t += dt; const s = r.t; if (s < 0) continue; const N = k => pi[r.post + '_' + k], base = q.walk != null ? pi.stand : q.p, g = r.g, first = r.first; if (t0 <= 0) { this.speak(q, '!', first ? .75 : .4, 0); r.turn = clamp(wrap(Math.atan2(S.p.x - q.x, S.p.z - q.z) - q.ry), ...(r.post === 'stand' ? [-2.6, 2.6] : r.post === 'sit' ? [-.6, .6] : [-.12, .12])); }
      const A = first ? .80 : .15; if (first && t0 < A && s >= A && r.line) this.speak(q, r.line, r.T - A - .3, r.pitch); if (!first && t0 < .35 && s >= .35 && r.line) this.speak(q, r.line, 1.7, r.pitch);
      const wave = .5 + .5 * Math.sin(s * (g === 'lol' ? 17 : 11)), one = N(g === 'lol' ? 'lol1' : g === 'huff' ? 'huff' : 'hi1'), two = N(g === 'lol' ? 'lol2' : g === 'huff' ? 'huff' : 'hi2'); let m; const end = r.T - .35;
      if (first && s < .14) m = [base, N('gasp'), sm(s / .14)]; else if (first && s < A) m = [N('gasp'), one, .14 * Math.max(0, Math.sin(s * 40))]; else if (first && s < A + .16) m = [N('gasp'), one, sm((s - A) / .16)]; else if (!first && s < .2) m = [base, one, sm(s / .2)]; else if (s < end) m = [one, two, wave * sm(Math.min(s - A - .16, end - s) * 5)]; else m = [one, base, sm((s - end) / .33)];
      q.mix = m; q.face = s > A && s < end ? g === 'huff' ? 1 : 2 : 0; q.turn = r.turn * sm(Math.min(s * 4, (r.T - s) * 3)); q.hop = first && s < .36 ? (r.post === 'stand' ? .20 : .16) * Math.sin(s / .36 * PI) : g === 'lol' && s < end ? .014 * Math.abs(Math.sin(s * 17)) : 0;
      if (s >= r.T) { q.mix = null; q.hop = q.turn = 0; q.face = 0; q.re = null; q.calm = t + 2.5; this.on.splice(this.on.indexOf(r), 1); }
    }
  }
  // speech bubbles
  speak(q, text, T, pitch) { if (!this.el) return; this.bubs ??= []; const old = this.bubs.find(b => b.q === q); if (old) this.drop(old); const e = document.createElement('div'); e.className = text === '!' ? 'bub ex' : 'bub'; e.textContent = text; this.el.append(e); this.bubs.push({ q, e, T, t: 0 }); if (pitch) this.S.sound.babble(Math.min(9, 2 + text.length / 5 | 0), pitch); }
  drop(b) { b.e.remove(); this.bubs.splice(this.bubs.indexOf(b), 1); }
  place(dt) { if (!this.bubs?.length) return; const { S, v } = this, c = S.cam, W = innerWidth, H = innerHeight, me = S.play, taken = []; for (const b of [...this.bubs]) { b.t += dt; if (b.t > b.T || me.dive) { this.drop(b); continue; } const q = b.q, hero = q === S.hero; const high = hero ? (S.hero.state === 'sprawl' ? 1.0 : 1.82) : q.re ? { stand: 1.80, sit: 1.02, chair: 1.08, seat: 1.42 }[q.re.post] : q.high ? q.high - (q.state === 'sit' || q.state === 'row' ? .40 : q.state === 'lie' || q.state === 'gaze' ? 1.2 : 0) : 1.2; v.set(hero ? S.p.x : q.x, (hero ? S.hero.y : q.y) + high, hero ? S.p.z : q.z).project(c); const on = v.z < 1 && !me.photo && Math.abs(v.x) < 1.25; b.e.style.visibility = on ? '' : 'hidden'; if (!on) continue; b.w ??= b.e.offsetWidth; b.h ??= b.e.offsetHeight; let x = clamp((v.x * .5 + .5) * W, b.w / 2 + 10, W - b.w / 2 - 10), y = clamp((.5 - v.y * .5) * H - 12, 150 + b.h, H - 40); for (const o of taken) if (Math.abs(o.x - x) < (o.w + b.w) / 2 + 6 && Math.abs(o.y - y) < b.h + 8) y = o.y - b.h - 10; taken.push({ x, y, w: b.w }); b.e.style.transform = `translate(${(x - b.w / 2).toFixed(1)}px,${(y - b.h).toFixed(1)}px)`; } }
}
