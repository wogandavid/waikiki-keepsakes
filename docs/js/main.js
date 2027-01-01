import { THREE, Pass, target } from './gpu.js';
import { Site, SITE_GLSL } from './site.js';
import { ShallowWater, WINDOW_GLSL } from './swe.js';
import { Sky, SKY_GLSL, SEA_GLSL, solar, sunsetUTC, BX } from './sky.js';
import { SandSim, churnTile, foamTile } from './sand.js';
import { Ripples } from './ripples.js';
import { Ground } from './ground.js';
import { Post } from './post.js';
import { buildWorld } from './world.js';
import { Sound } from './sound.js';
import { spray } from './spray.js';
import { cascades, library, shared, ENC } from './render.js';
import { lib } from './mat.js';
import { Dog, loadDog } from './dog.js';
import { Hero } from './hero.js';
import { Pal } from './pal.js';
import { Book } from './book.js';
import { Play } from './play.js';
import { Reef, loadTurtle } from './reef.js';
import { Stand } from './stand.js';
import { Cruise } from './cruise.js';
import { Marks } from './marks.js';
import { React } from './react.js';
import { Welcome } from './welcome.js';
import { Saves } from './saves.js';
import { Who } from './who.js';
import { Bag } from './bag.js';
import { Weather } from './weather.js';
import { Studio } from './studio.js';
import { Shop } from './shop.js';
import { Cafe } from './cafe.js';
import { Canoe } from './canoe.js';
import { Evening, NIGHT } from './evening.js';
import { Hike } from './hike.js';

const Q = new URLSearchParams(location.search), TEST = Q.has('test'), $ = i => document.getElementById(i);
const TIERS = {
  low: { swe: { nx: 320, nz: 272, dx: .5 }, sand: { n: 768, dx: .02 }, scale: 1.5, rs: 1, msaa: 4, shadow: 1024, tex: 128, palms: .5 },
  medium: { swe: { nx: 512, nz: 448, dx: .32 }, sand: { n: 1024, dx: .02 }, scale: 1.5, rs: 1, msaa: 4, shadow: 2048, tex: 128, palms: .8 },
  high: { swe: { nx: 832, nz: 704, dx: .2 }, sand: { n: 2048, dx: .0125 }, scale: 2, rs: 1, msaa: 4, shadow: 3072, tex: 128, palms: 1 },
  test: { swe: { nx: 224, nz: 420, dx: .32 }, sand: { n: 768, dx: .02 }, scale: 1, rs: 1, msaa: 4, shadow: 1536, tex: 128, palms: .8 },
};
const touch = matchMedia('(pointer:coarse)').matches;
const store = { get(k, d) { try { return localStorage.getItem('waikiki.' + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('waikiki.' + k, v); } catch { } } };
let tier = Q.get('q') || store.get('quality', touch ? 'low' : 'medium'); if (!TIERS[tier]) tier = 'medium';
const T = TIERS[tier];

const step = async (msg, f) => { $('status').textContent = msg; $('bar').style.transform = `scaleX(${f})`; await new Promise(r => setTimeout(r, 20)); };
const S = {}; // everything alive
S.saves = new Saves(); // starts looking for saved games while the beach loads

async function boot() {
  const canvas = $('view');
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: TEST }); } catch { throw new Error('This browser could not start WebGL 2.'); }
  const gl = r.getContext(); if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('This device cannot render to floating-point textures, which the wave solver needs.');
  { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.deleteFramebuffer(f); gl.deleteTexture(t); r.resetState(); if (!ok) throw new Error('This device lacks the 32-bit graphics precision the wave solver needs. Try a laptop or desktop.'); }
  gl.getExtension('OES_texture_float_linear'); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; r.autoClear = false;
  S.r = r;
  await step('Reading the shoreline', .08); S.site = await new Site().load();
  await step('Painting the sky', .16); S.sky = new Sky(r);
  await step('Raking the sand', .26); S.sand = new SandSim(r, T.sand); const churn = churnTile(r, tier === 'low' ? 512 : 1024), foam = foamTile(r);
  await step('Raising a light breeze', .34); S.rip = new Ripples(r);
  S.light = new THREE.DirectionalLight(0xffffff, 1); lib.glsl = cascades(S.light, T.shadow).glsl; S.water = new ShallowWater(r, S.site, T.swe); S.ground = new Ground({ glsl: lib.glsl, site: S.site, water: S.water, sand: S.sand, churn, foam, ripples: S.rip, sky: S.sky });
  S.scene = new THREE.Scene(); S.cam = new THREE.PerspectiveCamera(62, 1, .2, 60000); S.cam.layers.enable(1); S.cam.layers.enable(2); S.cam.rotation.order = 'YXZ';
  S.bg = background(S.sky, S.cam); S.scene.add(S.bg, S.ground.mesh);
  const L = S.light; L.castShadow = true; L.intensity = 1; S.scene.add(L, L.target); S.sound = new Sound(); S.sound.load(); await step('Unpacking the paintbox', .38); await library(r, T.tex);
  await step('Building the Moana and the seafront', .42); S.world = await buildWorld(S, T); S.dog = new Dog(S, await loadDog()); S.hero = new Hero(S, await (await fetch('data/hero.json')).json()); S.play = new Play(S, P, C, inp, keys); await step('Planting the reef', .46); S.stand = new Stand(S); S.shop = new Shop(S); S.cafe = new Cafe(S); S.reef = new Reef(S, await loadTurtle()); S.cruise = new Cruise(S, S.play); S.canoe = new Canoe(S, S.play); S.react = new React(S); S.evening = new Evening(S); S.pal = new Pal(S, await (await fetch('data/pal.json')).json()); S.weather = new Weather(S); S.hike = new Hike(S); await document.fonts.load('600 66px Mali', 'Sail').catch(() => {}); S.marks = new Marks(S); S.play.join();
  S.scene.add(spray(S.ground, tier === 'low' ? 1500 : 5000)); S.post = new Post(r, T); S.probe = new Probe(r, S.water); 
  resize(); addEventListener('resize', resize);
  setTime(true);
  // let the surf run for a while so the first frame is a living shoreline
  const p = S.p; S.water.recenter(p.x, S.site.shoreZ(p.x)); const warm = +(Q.get('warm') ?? 26), n = Math.ceil(warm / S.water.dt), chunk = 90;
  for (let i = 0; i < n; i++) { S.water.step(); if (i % 3 == 2) S.water.doTrace(3 * S.water.dt); if (i % chunk == 0) await step('Waiting for the first set', .5 + .48 * i / n); }
  await step('Ready', 1);
}

function background(sky, cam) {
  const u = { ...sky.u, uInv: { value: new THREE.Matrix4() }, uCamW: { value: new THREE.Matrix4() }, uDisc: { value: new THREE.Vector3() }, uWet: { value: 0 }, uBow: { value: 0 }, uAnti: { value: new THREE.Vector3(0, 0, 1) }, uTime: { value: 0 }, uEnc: shared.uEnc, uFrameN: shared.uFrameN, uMirror: shared.uMirror, uDeep: shared.uDeep, uTopY: shared.uTopY };
  const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: `precision highp float; in vec3 position; uniform mat4 uInv,uCamW; out vec3 d; void main(){ vec4 v=uInv*vec4(position.xy,1.,1.); d=mat3(uCamW)*(v.xyz/v.w); gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: `precision highp float; precision highp sampler2D; in vec3 d; out vec4 o; uniform vec3 uDisc,uAnti; uniform float uTime,uWet,uBow; ` + SKY_GLSL + SEA_GLSL + ENC + `
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){ vec3 v=normalize(d); if(uDeep>.5){ o=vec4(enc(seaG(v)),1.); return; } vec3 q=normalize(vec3(v.x,max(v.y,0.),v.z)); vec3 c=skyL(q,0.); float ca=textureLod(uCloud,domeUv(q)+vec2(uDrift,0.),0.).a*uCloudK;
      // a big soft storybook sun
      float g=acos(clamp(dot(v,uSun),-1.,1.)), low=1.-smoothstep(.15,.6,uSun.y); float R=mix(.020,.034,low); vec3 sc=mix(vec3(1.,.97,.86),mix(cSun,vec3(1.,.93,.72),.62),low); float k=smoothstep(R*1.04,R*.96,g)*(1.-ca*.85)*step(-.002,v.y); c=mix(c,sc*1.5,k*(1.-uWet*.85)); c+=cSun*(.24*exp(-g*9.)+.30*smoothstep(R*1.9,R*1.75,g)*(1.-k)*.5)*(1.-ca*.5)*(1.-uWet*.7);
      // a rainbow, red outside; a second, fainter one runs the other way round
      if(uBow>.01){ float a=acos(clamp(dot(v,uAnti),-1.,1.))*57.29578, k1=uBow*smoothstep(-.005,.10,v.y); for(int j=0;j<2;j++){ float u=j==0?(a-39.6)/3.6:(54.5-a)/4.2; float e=smoothstep(0.,.16,u)*smoothstep(1.,.86,u); vec3 b=clamp(vec3(smoothstep(.42,.72,u)+.45*smoothstep(.16,.0,u),smoothstep(.16,.44,u)*smoothstep(.94,.66,u),smoothstep(.52,.28,u)),0.,1.); c=mix(c,c*.50+b*vec3(1.05,.92,1.05)*.72,e*k1*(j==0?.72:.20)); } c+=.05*k1*smoothstep(40.,37.,a); }
      float n=smoothstep(.02,-.10,uSun.y); if(n>0.&&v.y>.03){ vec2 u=vec2(atan(v.z,v.x)*60.,asin(v.y)*62.),i=floor(u),f=fract(u)-.5; float r=h(i); vec2 o2=(vec2(h(i+3.),h(i+7.))-.5)*.7; c+=vec3(1.,.95,.85)*n*step(.90,r)*smoothstep(.10,.03,length(f-o2))*(1.-ca)*(.6+.4*sin(uTime*2.+r*90.)); }
      o=vec4(enc(c),1.); }` }));
  m.frustumCulled = false; m.layers.set(1); m.renderOrder = -10; m.u = u; return m;
}

class Probe { // reads back what the water is doing at the walker's feet, asynchronously
  constructor(r, w) { this.r = r; this.w = w; this.t = target(2, 1, { type: THREE.FloatType, minFilter: 1003, magFilter: 1003 }); this.v = { h: 0, film: 0, damp: 0, sp: 0, foam: 0, b: 1 };
    this.p = new Pass(SITE_GLSL + WINDOW_GLSL + `uniform sampler2D uR,uF; uniform vec2 uP; out vec4 o; void main(){ vec2 u=winUv(uP); vec4 r=texture(uR,u),f=texture(uF,u); if(gl_FragCoord.x<1.)o=vec4(r.x,f.z,f.w,r.w); else { float s=0.; for(int i=0;i<24;i++){ vec2 k=vec2(float(i%6)-2.5,float(i/6)*1.5)*4.; s+=texture(uF,winUv(uP+k)).x; } o=vec4(s/24.,0,0,1); } }`, { ...w.shared, uR: { value: null }, uF: { value: null }, uP: { value: new THREE.Vector2() } }); this.buf = new Float32Array(8); }
  update(x, z) { const u = this.p.uniforms; if (this.busy) return; u.uP.value.set(x, z); u.uR.value = this.w.surfTex; u.uF.value = this.w.foamTex; this.p.render(this.r, this.t); this.busy = true;
    this.r.readRenderTargetPixelsAsync(this.t, 0, 0, 2, 1, this.buf).then(b => { Object.assign(this.v, { h: b[0], film: b[1], damp: b[2], sp: b[3], foam: b[4] }); this.busy = false; }, () => { this.busy = false; }); }
}

// ------------------------------------------------------------------ time of day
const C = S.clock = { day: +(Q.get('day') ?? store.get('day', 301)), mins: +(Q.get('m') ?? 150) }; // minutes until sunset; drifts toward the scrapbook's `target`
function setTime() {
  const ss = sunsetUTC(C.day), u = ss - C.mins / 60, s = solar(C.day, u), z = solar(C.day, ss); S.sky.setSun(s.az, s.el, z.az);
  const h = u - 10, hh = Math.floor(h), mm = Math.floor((h - hh) * 60), k = `${(hh + 11) % 12 + 1}:${String(mm).padStart(2, '0')} ${hh % 24 < 12 ? 'am' : 'pm'}`; if (C.text !== k) $('clock').textContent = C.text = k;
}
// ------------------------------------------------------------------ player
const P = S.p = { x: +(Q.get('x') ?? 29), z: 0, y: 2, face: 0, yaw: 0, pitch: +(Q.get('pitch') ?? -.12), v: new THREE.Vector2(), hard: false }; // yaw, pitch: the camera. face: where she is heading
const keys = new Set(), inp = { x: 0, y: 0, run: false, lx: 0, ly: 0 }; // x, y: the walk stick. lx, ly: the look stick
S.store = store;
function place() { const s = S.site; P.z = +(Q.get('z') ?? S.world.ezs(P.x) - 1.9); if (Q.has('d')) P.z = s.shoreZ(P.x) + +Q.get('d'); const a = Q.has('az') ? +Q.get('az') * Math.PI / 180 - BX : Math.atan2(S.sky.sun.z, S.sky.sun.x) + .5; P.yaw = -Math.PI / 2 - a; P.face = Q.has('face') ? +Q.get('face') : P.yaw + Math.PI; P.y = S.world.floor(P.x, P.z) ?? s.bed(P.x, P.z); S.play.place(); }

// ------------------------------------------------------------------ frame
let W = 1, H = 1, rs = 1, w0 = 1, h0 = 1;
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, T.scale); W = Math.max(2, Math.round(w * pr)); H = Math.max(2, Math.round(h * pr)); S.r.setPixelRatio(1); S.r.setSize(W, H, false); w0 = Math.max(2, Math.round(W * T.rs * rs)); h0 = Math.max(2, Math.round(H * T.rs * rs)); S.post.size(w0, h0, W, H); S.cam.aspect = w / h; S.play?.fit(w, h); S.cam.updateProjectionMatrix(); }
let frameN = 0, shadowAt = [1e9, 1e9, 0];
function frame(dt, simMax = 4) {
  const { r, sky, water, sand, ground, cam, light, world } = S; frameN++; r.info.reset();
  { const D = (S.evening.on ? NIGHT : S.play.book.d.target) - C.mins; sky.u.uCloudK.value = 1; if (!S.held && !S.hike.on && (!TEST || S.rush)) C.mins += Math.sign(D) * Math.min(Math.abs(D), dt * (S.rush ?? .55)); } setTime(); sky.u.uDrift.value = water.time.value * .00022; const st = Math.min(dt, .066), t = water.time.value;
  if (inp.lx || inp.ly) S.play.look(inp.lx * st * 2.1, inp.ly * st * 1.3, S.play.photo ? .6 : 1); // held over, the view keeps turning
  S.play.update(st, t); S.weather.update(st, t); cam.updateMatrixWorld(); { const x = S.hike.on ? 29 : P.x; water.recenter(x, S.site.shoreZ(x)); } water.advance(st, simMax); S.probe.update(P.x, P.z);
  S.rip.update(water.time.value); sand.recenter(P.x, P.z); sand.update(Math.min(dt, .05), water, 2); if (S.simOnly) return;
  const e = sky.up;
  world.update(dt, water.time.value, S); shared.uFrameN.value = frameN % 4096; shared.uEnc.value = .3; shared.uPixA.value = 2 * Math.tan(cam.fov * Math.PI / 360) / h0; shared.uCsmOn.value = e > 1e-3 ? 1 : 0;
  if (light.castShadow && e > 1e-3 && (Math.hypot(P.x - shadowAt[0], P.z - shadowAt[1]) > 4 || Math.abs(C.mins - shadowAt[2]) > .1 || tier !== 'low' || frameN % 2 == 0 || S.play.boat)) { shadowAt = [P.x, P.z, C.mins]; light.shadow.at.set(P.x, 4 + (light.shadow.lift || 0), P.z); cam.getWorldDirection(light.shadow.fwd).setY(0).normalize(); light.shadow.sun = sky.sun; light.target.position.set(P.x, 4 + (light.shadow.lift || 0), P.z); light.position.copy(light.target.position).addScaledVector(sky.sun, 260); light.target.updateMatrixWorld(); light.updateMatrixWorld(); r.shadowMap.needsUpdate = true; }
  const su = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; light.shadow.restore(); r.shadowMap.needsUpdate = su; ground.sync(cam, light, h0);
  const b = S.bg.u; b.uInv.value.copy(cam.projectionMatrixInverse); b.uCamW.value.copy(cam.matrixWorld); 
  r.setRenderTarget(S.post.hdr); r.setClearColor(0, 1); r.clear(); r.render(S.scene, cam); r.setRenderTarget(null); S.post.finish(water.time.value); S.play.after(); S.sound.update(S.probe.v, dt);
}
let prev = 0, slow = 0, fast = 0, running = false, fps = 60, raf = 0;
function loop(t) { if (!running) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); const dt = Math.min(.1, Math.max(.001, (t - prev) / 1000 || .016)); prev = t; frame(dt); if (frameN === 4) $('intro').classList.add('live'); fps += (1 / dt - fps) * .05;
  // keep it smooth: trade resolution for frame rate
  if (dt > 1 / 38) { slow++; fast = 0; } else { fast++; slow = Math.max(0, slow - 1); } if (slow > 90 && rs <= .62 && tier !== 'low') { $('slow').hidden = false; slow = -1e9; } if (slow > 45 && rs > .62) { rs = Math.max(.62, rs * .85); slow = 0; resize(); } if (fast > 900 && rs < 1) { rs = Math.min(1, rs * 1.12); fast = 0; resize(); } }

// ------------------------------------------------------------------ input + UI
function wire() {
  const v = $('view'), G = S.play, book = G.book, hello = S.hello = new Welcome(S), who = S.who = new Who(S), bag = S.bag = new Bag(S), studio = S.studio = new Studio(S); addEventListener('keydown', e => { if (studio.isOpen) { if (e.code === 'Escape') { e.preventDefault(); studio.close(); } return; } if (who.isOpen) { if (e.code === 'Escape') { e.preventDefault(); who.close(); } return; } if (bag.isOpen) { if (/Escape|KeyI/.test(e.code)) { e.preventDefault(); bag.item && e.code === 'Escape' ? bag.look(null) : bag.close(); } return; } if (hello.isOpen) { if (e.code === 'Escape') { e.preventDefault(); hello.close(); } return; } if (e.target.closest?.('select,input') || e.repeat && !/Arrow|Key[WASD]|Shift/.test(e.code)) return; if (book.isOpen) { if (e.code === 'Escape' && !$('big').hidden) { e.preventDefault(); $('big').hidden = true; } else if (/Escape|KeyB/.test(e.code)) { e.preventDefault(); book.close(); } else if (e.code === 'ArrowRight') book.show(book.at + 1); else if (e.code === 'ArrowLeft') book.show(book.at - 1); return; }
    if (e.target.closest?.('button') && /Space|Enter/.test(e.code)) return; keys.add(e.code); if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'KeyM') mute(); if (e.code === 'KeyE') G.act(0); if (e.code === 'KeyQ') G.act(1); if (e.code === 'KeyC') G.photo ? G.closeCam() : G.openCam(); if (e.code === 'KeyB') book.open(); if (e.code === 'KeyI') G.toBag(); if (e.code === 'KeyF') G.call(); if (e.code === 'KeyR' && !e.repeat && !document.body.classList.contains('norun')) G.dash(); if (e.code === 'Space' && G.photo) G.shoot(); if (e.code === 'Escape') { if (G.photo) G.closeCam(); else if (G.writing) G.stopWriting(); } }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); inp.lx = inp.ly = 0; });
  const pad = walk => $(walk ? 'stick' : 'lookpad'), knob = (s, x, y) => s.querySelector('i').style.transform = x || y ? `translate(${x}px,${y}px)` : '';
  // full tilt walks briskly; pushing on past the ring jogs
  const drag = (p, e) => { if (p.stick) { const dx = (e.clientX - p.sx) / 46, dy = (e.clientY - p.sy) / 46, L = Math.hypot(dx, dy), l = Math.max(1, L); inp.x = dx / l; inp.y = -dy / l; inp.run = L > (inp.run ? 1.35 : 1.6); knob(pad(1), inp.x * (inp.run ? 52 : 38), -inp.y * (inp.run ? 52 : 38)); } else if (p.eye) { const dx = (e.clientX - p.hx) / 46, dy = (e.clientY - p.hy) / 46, L = Math.hypot(dx, dy), l = Math.max(1, L), m = Math.min(1, L), u = Math.max(0, m - .12) / .88, g = L ? u * (.35 + .65 * u) / m / l : 0; inp.lx = dx * g; inp.ly = dy * g; knob(pad(0), dx / l * 46, dy / l * 46); } }; // gentle near the middle, for lining up a photo
  const pts = new Map(), spread = () => { const a = [...pts.values()].filter(p => !p.stick && !p.eye); return a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0; }; let pinch = 0;
  v.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; $('panel').hidden = true; v.setPointerCapture?.(e.pointerId); const finger = e.pointerType !== 'mouse'; if (finger) document.body.classList.add('touch'); const draw = G.writing && !(finger && Math.hypot(e.clientX - pad(1).offsetLeft - 64, e.clientY - pad(1).offsetTop - 64) < 74), stick = finger && !draw && e.clientX < innerWidth * .45, p = { t0: performance.now(), ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, stick, draw }; pts.set(e.pointerId, p); pinch = spread(); if (draw) { G.draw(e.clientX, e.clientY, true); return; } if (!finger) return;
    const s = pad(stick), hx = s.offsetLeft + s.offsetWidth / 2, hy = s.offsetTop + s.offsetHeight / 2, near = Math.hypot(e.clientX - hx, e.clientY - hy) < 74; if (!stick && !near) return; p.eye = !stick; s.classList.add('on', 'used'); if (stick && near) { p.sx = hx; p.sy = hy; } p.hx = near || stick ? hx : e.clientX; p.hy = near || stick ? hy : e.clientY; if (!near) s.style.transform = `translate(${e.clientX - hx}px,${e.clientY - hy}px)`; drag(p, e); });
  v.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; if (p.draw) { G.draw(e.clientX, e.clientY); return; } drag(p, e); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (p.eye) return; if (G.photo && spread()) { const d = spread(); if (pinch) G.zoomBy(d / pinch); pinch = d; return; } if (!p.stick) G.look(dx, dy, e.pointerType === 'mouse' ? .0040 : .0046); });
  const up = e => { const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); pinch = spread(); if (p.draw) { G.draw(0, 0, false, true); return; } if (e.type === 'pointerup' && !G.photo && performance.now() - p.t0 < 350 && Math.hypot(e.clientX - p.ox, e.clientY - p.oy) < 12 && S.dog.hit(e.clientX, e.clientY)) G.pet(true); if (p.stick) { inp.x = inp.y = 0; inp.run = false; } if (e.pointerType !== 'mouse' && (p.stick || p.eye) && ![...pts.values()].some(q => p.stick ? q.stick : q.eye)) { if (p.eye) inp.lx = inp.ly = 0; const s = pad(p.stick); s.classList.remove('on'); s.style.transform = ''; knob(s, 0, 0); } }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  v.addEventListener('wheel', e => { e.preventDefault(); if (G.photo) G.zoomBy(Math.exp(-e.deltaY * .0016)); }, { passive: false }); addEventListener('gesturestart', e => e.preventDefault()); 
  $('act').addEventListener('click', () => G.act(0)); $('act2').addEventListener('click', () => G.act(1)); $('cambtn').addEventListener('click', () => G.openCam()); $('camx').addEventListener('click', () => G.closeCam()); $('flip').addEventListener('click', () => G.flip()); $('zoom').addEventListener('click', () => G.zoomStep()); $('shoot').addEventListener('click', () => G.shoot()); $('bookbtn').addEventListener('click', () => book.open()); $('bagbtn').addEventListener('click', () => G.toBag()); $('paw').addEventListener('click', () => G.call()); { const b = $('runbtn'); let down = 0; b.addEventListener('pointerdown', () => { down = performance.now(); G.dash(); }); b.addEventListener('click', () => { if (performance.now() - down > 900) G.dash(); down = 0; }); } // a second finger gets no click while the first is on the ring $('goal').addEventListener('click', () => book.open(G.goalPage));
  const heard = () => { const s = S.sound, b = $('sound'), k = s.muted ? 'Sound off' : s.blocked ? 'Tap for sound' : 'Sound on'; if (b.textContent !== k) b.textContent = k; $('soundinfo').textContent = s.report; }; S.sound.changed = heard; setInterval(() => { if (!$('panel').hidden) heard(); }, 1000);
  const mute = () => { const s = S.sound; if (!s.muted && s.blocked) s.start(); else s.mute(); heard(); }; $('sound').addEventListener('click', mute); $('soundtest').addEventListener('click', () => { S.sound.test(); heard(); });
  const days = [15, 46, 74, 105, 135, 166, 196, 227, 258, 301, 319, 349], mo = $('month'); mo.value = String(days.reduce((b, d, i) => Math.abs(d - C.day) < Math.abs(days[b] - C.day) ? i : b, 0)); mo.addEventListener('change', () => { C.day = days[+mo.value]; store.set('day', C.day); });
  const tm = $('time'); tm.addEventListener('input', () => { if (S.hike.on) return; const m = C.mins = -tm.value; S.evening.set(m < -40); if (!S.evening.on) { book.d.target = m; book.save(); } G.goal(); }); const qu = $('quality'); qu.value = tier; qu.addEventListener('change', () => { store.set('quality', qu.value); location.reload(); });
  $('gear').addEventListener('click', () => { const p = $('panel'); p.hidden = !p.hidden; tm.value = -C.mins; tm.disabled = $('tonight').disabled = $('shower').disabled = S.hike.on; $('trip').textContent = S.hike.on ? 'Head back to the beach' : 'Hike up Diamond Head'; $('tonight').textContent = S.evening.on ? 'Skip to the next afternoon' : 'Skip to the evening'; $('gear').setAttribute('aria-expanded', !p.hidden); heard(); who.note(); });
  $('players').addEventListener('click', () => { $('panel').hidden = true; $('gear').setAttribute('aria-expanded', false); who.open(null, false); });
  $('go').addEventListener('click', () => { $('intro').classList.add('gone'); S.sound.start(); const start = () => { $('hud').hidden = false; document.body.classList.add('playing'); if (touch) document.body.classList.add('touch'); G.begin(); }; S.saves.ready.then(() => who.open(() => { if (book.all) start(); else hello.open(touch, start); }, true)); });
  $('tonight').addEventListener('click', () => { $('panel').hidden = true; $('gear').setAttribute('aria-expanded', false); S.evening.skip(); });
  $('trip').addEventListener('click', () => { $('panel').hidden = true; $('gear').setAttribute('aria-expanded', false); S.hike.go(); });
  $('shower').addEventListener('click', () => { $('panel').hidden = true; $('gear').setAttribute('aria-expanded', false); S.weather.start(); });
  $('todo').addEventListener('click', () => { $('panel').hidden = true; $('gear').setAttribute('aria-expanded', false); hello.open(document.body.classList.contains('touch')); });
  $('slow').addEventListener('click', () => { store.set('quality', 'low'); location.reload(); });
  // browsers pause audio after a call, an alarm or a tab switch: the next touch brings it back
  for (const k of ['pointerup', 'touchend', 'keydown']) addEventListener(k, e => { if (e.target?.closest?.('#sound,#soundtest')) return; if (S.sound.blocked) { S.sound.wake(); setTimeout(heard, 400); } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { S.sound.sleep(); S.saves.flush(); } else S.sound.wake(); running = !document.hidden; if (running) { prev = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); });
}

boot().then(async () => {
  place(); S.dog.start(); if (!Q.has('m')) C.mins = S.play.book.d.target; resize(); if (TEST) { S.setTime = setTime; document.body.classList.add('bare'); if (!Q.has('hud')) document.body.classList.add('nohud'); $('hud').hidden = false; S.play.begin(); window.S = S; window.keys = keys; window.inp = inp; window.THREE = THREE; window.shot = (n = 1, dt = .033, o = {}) => { Object.assign(P, o.P || {}); if (o.keys) { keys.clear(); o.keys.forEach(k => keys.add(k)); } const so = S.simOnly; for (let i = 0; i < n; i++) { S.simOnly = so || i < n - 2; frame(dt, 4); } S.simOnly = so; return [P.x, P.z, S.cam.position.y, S.hero.state, JSON.stringify(S.probe.v), S.r.info.render.triangles]; }; if (Q.has('hud')) wire(); window.ok = 1; return; }
  S.r.setRenderTarget(S.post.hdr); S.r.compile(S.scene, S.cam); S.r.setRenderTarget(null); // everything ready before the first dive
  wire(); $('go').disabled = false; $('load').hidden = true; $('go').hidden = false; S.who.note(); await S.saves.ready; if (S.saves.L.length) { $('go').textContent = 'Back to the beach'; $('blurb').textContent = 'Your scrapbook is where you left it, and so is Moon.'; } $('go').focus({ preventScroll: true }); running = true; prev = performance.now(); raf = requestAnimationFrame(loop);
}).catch(e => { console.error(e); $('status').textContent = e.message; $('bar').parentElement.hidden = true; });
