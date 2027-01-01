// A passing shower. It comes in off the mountains, lasts under a minute, and leaves a rainbow.
// The rainbow is placed by hand over Diamond Head, which is roughly opposite the afternoon sun: its exact spot would be behind the hotels.
import { THREE } from './gpu.js';
import { ENC, shared } from './render.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, PI = Math.PI, sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, N = 900;
const IN = 7, RAIN = 34, OUT = 9, BOW = 75; // seconds: clouding over, raining, clearing, rainbow
const SAY = ['Liquid sunshine!', 'It’ll pass in a minute.', 'Ooh, that’s nice.', 'Just a sprinkle.'], GREY = { zen: V(.16, .27, .40), mid: V(.33, .43, .52), hor: V(.56, .62, .66), cl: V(.62, .66, .72), cs: V(.28, .33, .42), sun: V(.75, .72, .66) };
export class Weather {
  constructor(S) {
    this.S = S; this.t = null; this.wait = 150; this.wet = 0; this.bow = 0; this.spill = 0; this.u = S.bg.u; this.at = V();
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = R(); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
    this.ru = { uNow: { value: 0 }, uWet: { value: 0 }, uCam: { value: V() }, uCol: { value: V() }, uEnc: shared.uEnc, uFrameN: shared.uFrameN, uMirror: shared.uMirror };
    const m = this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.ru, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 s; uniform float uNow,uWet; uniform vec3 uCam; varying float vA; varying vec2 vQ; void main(){ vec3 B=vec3(22.,13.,22.), w=vec3(1.1,-(8.5+s.w*2.),.7); vec3 p=s.xyz*B+w*uNow; p=uCam+mod(p-uCam+B*.5,B)-B*.5; vec3 d=normalize(w), f=normalize(uCam-p), r=normalize(cross(d,f)); float L=distance(p,uCam); p+=r*position.x*(.0045+L*.0011)-d*position.y*(.38+s.w*.25); vA=step(s.w*.9+.05,uWet)*smoothstep(.8,2.2,L)*smoothstep(12.,8.,L); vQ=position.xy; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'uniform vec3 uCol; varying float vA; varying vec2 vQ; ' + ENC + ' void main(){ float a=vA*.80*(1.-abs(vQ.x))*smoothstep(0.,.25,vQ.y)*smoothstep(1.,.3,vQ.y); if(a<.01)discard; gl_FragColor=vec4(enc(uCol),a); }' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 18; m.layers.set(1); S.scene.add(m);
  }
  get on() { return this.t != null; }
  get dry() { const { S } = this; return S.play.dive || S.shop.inside; }
  get fair() { return !this.S.evening.on && this.S.clock.mins > 8; }
  start() { const me = this.S.play; if (this.on) return; if (!this.fair) { me.say('A rainbow needs the sun. Try an earlier time of day.', 5); return; } this.t = 0; this.told = 0; }
  stop() { this.t = null; this.wet = this.bow = 0; this.wait = 200; }
  update(dt, now) {
    const { S, u } = this, P = S.p, me = S.play; if (!this.on) { if (this.fair && !me.title && !me.dive && !S.cruise.aboard && (this.wait -= dt) < 0) this.start(); } else {
      const t = this.t += dt, end = IN + RAIN + OUT; if (S.evening.on) return this.stop(); this.wet = sm(0, IN, t) * (1 - sm(IN + RAIN, end, t)); this.bow = sm(IN + RAIN - 4, end, t) * (1 - sm(end + BOW - 14, end + BOW, t)); if (S.clock.mins < 3) this.bow *= Math.max(0, S.clock.mins / 3);
      const say = (n, s, T) => { if (this.told >= n) return; this.told = n; if (!me.dive && !me.photo) me.say(s, T); }; if (t > 2) say(1, 'A passing shower. They never last long here.', 5); if (t > IN + 5 && this.told < 2) { this.told = 2; const A = S.world.beach.P.items.filter(p => !p.re && Math.hypot(p.x - P.x, p.z - P.z) < 16).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)); if (A.length && !this.dry) S.react.speak(A[Math.min(A.length - 1, R() * 2 | 0)], SAY[R() * SAY.length | 0], 2.6, 260); } if (t > end - 2) say(3, 'Look, a rainbow! It’s over by Diamond Head.', 7); if (t > end + BOW) { this.stop(); this.wait = 260 + R() * 120; } }
    const k = this.wet, c = S.sky.c, falling = this.dry ? 0 : sm(.45, .95, k); // the cloud arrives before the rain does
    if (k > 0) { for (const n in GREY) c[n].lerp(GREY[n], k * .62); S.sky.sunE.multiplyScalar(1 - .68 * k); c.A.multiplyScalar(1 - .06 * k); } u.uWet.value = k; u.uBow.value = this.bow; S.sound.wet = this.dry && !me.dive ? falling || k * .35 : sm(.45, .95, k);
    { const s = S.sky.sun, y = Math.max(-.34, Math.min(-.10, -s.y)), f = Math.sqrt(1 - y * y), a = .20; u.uAnti.value.set(Math.cos(a) * f, y, Math.sin(a) * f); }
    this.m.visible = falling > .01; if (!this.m.visible) return; this.ru.uNow.value = now; this.ru.uWet.value = falling; this.ru.uCam.value.copy(S.cam.position); this.ru.uCol.value.copy(c.A).multiplyScalar(1.25).addScalar(.18);
    for (this.spill += dt * 70 * falling; this.spill > 1; this.spill--) { const a = R() * 2 * PI, r = 1 + 7 * Math.sqrt(R()), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r, y = Math.max(S.world.floor(x, z) ?? S.site.bed(x, z), .02); me.glints.add(x, y + .03, z, [.75, .85, .95], .035, .16 + R() * .1, (R() - .5) * .5, .55, (R() - .5) * .5); }
  }
  // points along the arch, for the camera
  judge(play, hit) { if (this.bow < .35) return ''; const A = this.u.uAnti.value, c = this.S.cam.position, r = V(-A.z, 0, A.x).normalize(), up = V().crossVectors(r, A).normalize(); if (up.y < 0) up.negate(); let n = 0; for (let i = 0; i <= 18; i++) { const a = PI * i / 18, d = A.clone().multiplyScalar(.743).addScaledVector(r, .669 * Math.cos(a)).addScaledVector(up, .669 * Math.sin(a)); if (d.y > .07 && d.z > -.06 && play.inside(play.seen(c.x + d.x * 900, c.y + d.y * 900, c.z + d.z * 900), .94)) n++; } if (n >= 3) hit.push('ph_bow'); return n || play.book.has('ph_bow') ? '' : 'Point the camera at the rainbow'; }
}
