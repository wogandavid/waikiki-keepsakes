// The scrapbook: what there is to do, what has been done, and the photos. saves.js keeps it.
import { KINDS, FINDS } from './finds.js';
import { blank } from './saves.js';
const $ = i => document.getElementById(i);
export const PAGES = [
  { id: 'comb', title: 'Beachcombing', sub: 'Moon has the better nose. Follow along.', keep: 'sunrise', keepHint: 'Moon will dig up something rare once this page is full.', tasks: [
    { id: 'finds', finds: true, text: 'Six kinds of treasure', hint: 'Walk the sand. When Moon runs ahead and sits down, there’s something in the sand.' },
    { id: 'ph_dog', photo: true, text: 'Moon beside a find', hint: 'When Moon sits by a find, take the photo before you pick it up.' },
    { id: 'ph_feet', photo: true, text: 'Your own footprints', hint: 'Walk along the sand, then look back at your trail.' },
    { id: 'ph_write', photo: true, text: 'Something written in the sand', hint: 'Stand on the sand and tap Write.' },
    { id: 'ph_bow', photo: true, extra: true, text: 'A rainbow after the rain', hint: 'Showers pass through in the daytime. When the rain stops, look toward Diamond Head.' } ] },
  { id: 'swim', title: 'A swim', sub: 'The water is warm and nobody is in a hurry.', keep: 'float', keepHint: 'Something will drift up to you once this page is full.', tasks: [
    { id: 'duck', text: 'Duck under a wave', hint: 'Swim out past where you can stand. As a wave lifts you, duck under it.' },
    { id: 'drift', text: 'Float on your back for a while', hint: 'In deep water, tap Float and lie still.' },
    { id: 'ph_moana', photo: true, text: 'The Moana from the water', hint: 'Look back at the hotel while you swim.' },
    { id: 'ph_shore', photo: true, text: 'Moon waiting on the shore', hint: 'Moon follows along the edge while you swim. Zoom in.' } ] },
  { id: 'turtle', title: 'Snorkeling with turtles', short: 'Snorkeling', place: 'stand', sub: 'There’s a hollow in the reef just past the dive flag.', keep: 'honu', keepHint: 'Take the mask back to the snorkel stand once this page is full.', tasks: [
    { id: 'beside', text: 'Swim beside a turtle', hint: 'Borrow a mask at the snorkel stand, swim out to the flag and look under. Keep three meters away and the turtle will let you follow.' },
    { id: 'ph_turtle', photo: true, text: 'A turtle, from a polite distance', short: 'Photograph a turtle', hint: 'Honu are protected here. Stay three meters back and zoom in.' },
    { id: 'ph_humu', photo: true, text: 'A humuhumu\u00ADnukunuku\u00ADāpuaʻa', short: 'Find the humuhumu', hint: 'Hawai‘i’s state fish. Look low, near the sand, for a black band and gold lines.' },
    { id: 'ph_school', photo: true, text: 'A cloud of yellow tang', hint: 'Fit eight or more in one photo.' },
    { id: 'ph_self', photo: true, extra: true, text: 'You and a turtle', hint: 'Under the water, open the camera, tap Selfie and turn until a turtle swims in behind you.' } ] },
  { id: 'sail', title: 'Sunset catamaran', short: 'Sunset sail', place: 'cat', sub: 'The yellow boat past the Moana. Moon can come too.', keep: 'bracelet', keepHint: 'The crew will have something for you when you’re back on the sand.', tasks: [
    { id: 'hoist', text: 'Help raise the sail', short: 'Tap “Raise the sail”', hint: 'Once you’re off the beach, tap “Raise the sail” from anywhere on deck.' },
    { id: 'net', text: 'Lie on the net at the bow', hint: 'Walk forward past the mast, step onto the net and lie down.' },
    { id: 'ph_dh', photo: true, text: 'Diamond Head from the water', short: 'Snap Diamond Head', hint: 'It’s ahead of the boat on the way out. Mind the sail.' },
    { id: 'ph_moon', photo: true, text: 'Moon at the bow', hint: 'Once the sail is up, Moon goes to feel the wind.' },
    { id: 'ph_sun', photo: true, text: 'The sun touching the sea', hint: 'The boat turns west for it. The sun will wait for you.' },
    { id: 'ph_pal', photo: true, extra: true, text: 'A selfie with David', hint: 'David waits by the boat and comes along. Open the camera on deck and tap Selfie.' } ] },
  { id: 'shop', title: 'Hibiscus Mart', short: 'Hibiscus Mart', place: 'shop', sub: 'Snacks, souvenirs and a sea breeze. They take shells.', keep: 'pin', keepHint: 'The shopkeeper has something for regulars. Say hello once this page is full.', tasks: [
    { id: 'trade', text: 'Trade a find for sand dollars', short: 'Trade a find at the counter', hint: 'Bring shells or sea glass to the counter. The shop pays in sand dollars.' },
    { id: 'snack', text: 'Buy something to eat', hint: 'Musubi, onigiri, shave ice. Eat it from your bag whenever you like.' },
    { id: 'plush', text: 'Bring a plush home', hint: 'There’s a kitten who dances hula, and a small dog on a surfboard.' },
    { id: 'ph_shop', photo: true, text: 'Moon in the shop', hint: 'Dogs are welcome here. Moon will find the snacks.' } ] },
  { id: 'canoe', title: 'Outrigger canoe', short: 'Outrigger', place: 'canoe', sub: 'The crew is one paddler short. Moon has already picked her seat.', keep: 'paddle', keepHint: 'The steersman has something for you once this page is full.', tasks: [
    { id: 'stroke', text: 'Paddle in time with the crew', short: 'Tap “Paddle”', hint: 'Climb in at the red canoe on the sand, then tap Paddle. Everyone keeps the same beat.' },
    { id: 'hut', text: 'Call the switch', short: 'Tap “Call Hut!”', hint: 'Once you’re in rhythm, call “Hut!” and the whole canoe changes sides.' },
    { id: 'ph_crew', photo: true, text: 'Your crew, mid-paddle', short: 'Photograph your crew', hint: 'Turn around in your seat, or take a selfie.' },
    { id: 'wave', text: 'Ride a wave home', hint: 'When the canoe is pointing at the beach, tap “Catch the wave”.' } ] },
  { id: 'shrimp', title: 'Garlic shrimp at Barefoot Beach Cafe', short: 'Garlic shrimp', place: 'cafe', sub: 'Past the canoes, toward Diamond Head. You’ll smell it first.', keep: 'recipe', keepHint: 'Say mahalo at the window once this page is full.', tasks: [
    { id: 'order', text: 'Order the garlic shrimp', short: 'Order at the window', hint: 'It’s five sand dollars. If you’re short, it’s on the house.' },
    { id: 'ph_plate', photo: true, text: 'The plate, before it’s gone', short: 'Photograph the plate', hint: 'Sit down first, then open the camera.' },
    { id: 'plain', text: 'A plain piece for Moon', hint: 'Garlic is bad for dogs, so the cook grills one plain.' },
    { id: 'eat', text: 'Eat every last shrimp', hint: 'With that view, take your time.' } ] },
  { id: 'evening', title: 'Evening at the Moana', short: 'Evening', place: 'evening', sub: 'When the sun is down, the band sets up under the banyan.', keep: 'ukulele', keepHint: 'Say mahalo to the band once this page is full.', tasks: [
    { id: 'torches', text: 'Light the torches', hint: 'Skip to the evening, or go up to the banyan in the Moana’s courtyard and tap “Stay for the evening”. Then light all four.' },
    { id: 'hula', text: 'Dance a hula with the band', short: 'Join the hula', hint: 'Join in at the front of the mat, and tap the side the dancers call.' },
    { id: 'ph_hula', photo: true, text: 'The dancers by torchlight', short: 'Photograph the dancers', hint: 'Fit all three in one photo.' },
    { id: 'stars', text: 'Find two star pictures', short: 'Look at the stars', hint: 'Lie back on the sand beside Moon and look around. The sky changes with the month.' },
    { id: 'ph_fire', photo: true, text: 'Fireworks over the water', short: 'Photograph the fireworks', hint: 'Wait on the sand after dark, and take it while one is open.' } ] },
  { id: 'hike', title: 'Sunrise on Diamond Head', short: 'Diamond Head', place: 'hike', sub: 'Lēʻahi, before the sun is up. Moon has been made an assistant ranger.', keep: 'compass', keepHint: 'The ranger at the top has something for you once this page is full.', tasks: [
    { id: 'echo', text: 'Make an echo in the tunnel', hint: 'The trail goes straight through the hill. Stop inside and tap “Call out”.' },
    { id: 'steps', text: 'Climb all 99 steps', hint: 'They start just past the tunnel. Moon will wait for you.' },
    { id: 'sunrise', text: 'Watch the sun come up', short: 'Watch the sunrise', hint: 'At the lookout, tap “Watch the sunrise”.' },
    { id: 'ph_leahi', photo: true, text: 'Waikīkī from the top', short: 'Photograph Waikīkī', hint: 'Once the sun is up, turn around and look down the coast.' },
    { id: 'ph_light', photo: true, text: 'The lighthouse, far below', short: 'Find the lighthouse', hint: 'It’s on the shore below the lookout. Stand at the rail and zoom in.' },
    { id: 'ph_top', photo: true, extra: true, text: 'You, David and Moon at the top', hint: 'At the lookout, open the camera and tap Selfie.' } ] },
];
const ICON = {
  turtle: '<path d="M34 62q-4-30 28-34 34 2 36 34-14 14-34 14-18 0-30-14z"/><path d="M98 60q8-14 18-10 8 6 0 14-8 6-18 2M44 70q-16 8-22 22 16 2 32-16M84 74q8 14 22 16 0-12-12-22M50 34l10 14 18-2 6-14M60 48l-6 16 10 12 16-4 4-16-6-10"/><circle cx="111" cy="57" r="1.6" fill="currentColor"/>',
  canoe: '<path d="M10 58q54 22 120-4-6 22-34 24-52 6-74-2-10-6-12-18z"/><path d="M40 68q14-28 44-22 18 4 22 22M30 92q40 12 84 0M56 54l-10-24M88 52l10-24M42 28q4-8 8 0l0 8-6 2zM94 26q6-8 10 0l-4 10-6-2z"/>',
  shrimp: '<path d="M20 66q50 14 100 0-6 28-50 28T20 66z"/><path d="M44 62q-6-24 16-26 18 2 14 16-10-6-16 2 0 6 4 10M78 62q-4-20 12-22 18 2 14 18-10-6-14 4M56 40l-8-10M96 42l6-12M66 48l6-4"/>',
  sail: '<path d="M70 14v62M74 18q34 28 36 54H74zM64 26q-26 20-30 46h30z"/><path d="M22 80h98l-8 14H30zM12 100q14-8 28 0t28 0 28 0 28 0"/>',
};
export class Book {
  constructor(S) { this.S = S; this.d = blank(); this.at = 0; this.build(); }
  // swap in a player's own scrapbook
  use(d) { this.d = d; this.fresh = false; }
  save() { this.S.saves?.touch(); }
  has(id) { return !!this.d.done[id]; }
  page(id) { return PAGES.find(p => p.id === id); }
  owner(id) { return PAGES.find(p => p.tasks?.some(t => t.id === id)); }
  ready(pid) { return this.must(pid).every(t => this.has(t.id)); }
  // extras are for fun: they never hold up a page
  must(pid) { return this.page(pid).tasks.filter(t => !t.extra); }
  finished(pid) { return this.ready(pid) && !!this.d.keep[this.page(pid).keep]; }
  get all() { return PAGES.every(p => p.soon || this.finished(p.id)); }
  get kinds() { return FINDS.filter(k => k in this.d.finds).length; }
  // a find goes in the jar; true when it is a new kind
  add(k) { const fresh = !(k in this.d.finds); this.d.finds[k] = (this.d.finds[k] ?? 0) + 1; if (fresh && this.kinds === 6) this.complete('finds'); this.save(); this.fresh = true; return fresh; }
  keepsake(k) { this.d.keep[k] = 1; this.sun(4); this.save(); this.fresh = true; const p = PAGES.find(p => p.keep === k); this.S.toast(`${p.short ?? p.title}: page finished`, 'page'); if (this.all) setTimeout(() => this.S.allDone?.(), 4200); }
  complete(id, img) { if (img) this.d.photos[id] = img; if (this.has(id)) { this.save(); return false; } this.d.done[id] = 1; this.sun(7); this.save(); this.fresh = true; const p = this.owner(id), t = p.tasks.find(t => t.id === id), M = this.must(p.id), n = M.filter(t => this.has(t.id)).length; this.S.toast(`${t.text}`, 'task', t.extra ? `${p.short ?? p.title}, an extra` : `${p.short ?? p.title}, ${n} of ${M.length}`); this.S.sound.notes([[0, 0], [4, .11], [7, .22], [12, .36]]); return true; }
  sun(m) { this.d.target = Math.max(Math.min(this.d.target, 14), this.d.target - m); }
  snap(img, kind = '') { this.d.snaps.push({ k: 's' + Date.now().toString(36) + kind, img }); if (this.d.snaps.length > 24) this.d.snaps.shift(); this.save(); this.fresh = true; }
  // ---- pages on screen
  build() { const el = $('book'); $('tabs').innerHTML = [...PAGES.map((p, i) => `<button role="tab" data-i="${i}" aria-label="${p.title}">${i + 1}</button>`), `<button role="tab" data-i="${PAGES.length}" aria-label="Snapshots">Snaps</button>`].join(''); el.addEventListener('click', e => { const b = e.target.closest('[data-i]'), n = e.target.closest('[data-go]'); if (b) this.show(+b.dataset.i); else if (n) this.show(this.at + +n.dataset.go); else if (e.target.closest('[data-way]')) { const w = e.target.closest('[data-way]').dataset.way; this.close(); if (w === 'hike') this.S.hike.go(); else if (w === 'evening' && !this.S.evening.on) this.S.evening.skip(); else { this.d.way = w; this.save(); this.S.play.goal(); } } else if (e.target.closest('#shut')) this.close(); else if (e.target.closest('#tosunset')) { this.close(); this.S.goSunset(); } const im = e.target.closest('.pol img'); if (im) { $('big').querySelector('img').src = im.src; $('bigdeco').hidden = im.closest('.deco') != null; $('big').hidden = false; } }); $('big').addEventListener('click', e => { if (e.target.closest('#bigdeco')) this.S.studio.open($('big').querySelector('img').src); else if (e.target.tagName !== 'IMG') $('big').hidden = true; }); }
  open(i) { if (i == null) i = this.at; this.fresh = false; $('book').hidden = false; this.S.sound.burst?.('page'); this.show(i); $('shut').focus({ preventScroll: true }); this.S.onBook?.(true); }
  close() { $('book').hidden = true; $('big').hidden = true; this.S.onBook?.(false); }
  get isOpen() { return !$('book').hidden; }
  show(i) { const n = PAGES.length; if (i !== this.at) this.S.sound.burst?.('page'); this.at = i = (i + n + 1) % (n + 1); for (const b of $('tabs').children) { b.setAttribute('aria-selected', +b.dataset.i === i); const p = PAGES[+b.dataset.i]; b.classList.toggle('full', !!p && !p.soon && this.finished(p.id)); } const L = $('leaf'); L.innerHTML = i === n ? this.snaps() : this.render(PAGES[i]); L.scrollTop = 0; L.style.animation = 'none'; void L.offsetWidth; L.style.animation = ''; }
  render(p) {
    const D = this.d; if (p.soon) return `<h2>${p.title}</h2><div class="soon"><svg viewBox="0 0 140 110" aria-hidden="true">${ICON[p.soon]}</svg><p>This page is still blank. It comes in a later update.</p></div>`;
    const pol = (t, k) => { const im = D.photos[t.id]; return `<li class="pol r${k % 4} ${im ? 'has' : ''}">${im ? `<img src="${im}" alt="${t.text}">` : `<div class="empty"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="M5 11h9l4-6h12l4 6h9v24H5z"/><circle cx="24" cy="22" r="8"/></svg></div>`}${t.extra ? '<em>Just for fun</em>' : ''}<b>${t.text}</b>${im ? '' : `<span>${t.hint}</span>`}</li>`; };
    const f = p.tasks.find(t => t.finds), acts = p.tasks.filter(t => !t.photo && !t.finds), ph = p.tasks.filter(t => t.photo), kd = D.keep[p.keep];
    return `<h2>${p.title}</h2><p class="sub">${p.sub}</p>${p.place && (!this.finished(p.id) || p.id === 'hike' || p.id === 'evening' && !this.S.evening?.on) && !this.S.play?.away ? `<button class="btn main way" data-way="${p.id}">${p.id === 'hike' ? 'Go to Diamond Head' : p.id === 'evening' && !this.S.evening?.on ? 'Skip to the evening' : 'Show me the way'}</button>` : ''}` +
      (f ? `<section><h3>${this.kinds === 6 ? 'All six kinds of treasure' : `Treasure, ${this.kinds} of 6 kinds`}</h3><ul class="jar">${FINDS.map(k => `<li class="${k in D.finds ? '' : 'no'}"><img src="img/${k}.png" alt=""><b>${k in D.finds ? KINDS[k].name : 'Not yet'}</b>${D.finds[k] > 1 ? `<i>${D.finds[k]}</i>` : ''}</li>`).join('')}</ul>${this.kinds < 6 ? `<p class="tip">${f.hint}</p>` : ''}</section>` : '') +
      (acts.length ? `<ul class="acts">${acts.map(t => `<li class="${this.has(t.id) ? 'ok' : ''}"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11"/>${this.has(t.id) ? '<path d="M8 14l5 5 8-10"/>' : ''}</svg><div><b>${t.text}</b>${this.has(t.id) ? '' : `<span>${t.hint}</span>`}</div></li>`).join('')}</ul>` : '') +
      `<ul class="pols">${ph.map(pol).join('')}</ul><div class="keep ${kd ? 'got' : ''}"><img src="img/${p.keep}.png" alt=""><div>${kd ? `<b>${KINDS[p.keep].name}</b><span>${KINDS[p.keep].note}</span>` : `<b>Keepsake</b><span>${p.keepHint}</span>`}</div></div>`;
  }
  snaps() { const s = this.d.snaps; return `<h2>Snapshots</h2><p class="sub">${s.length ? 'Your last 24 photos. Tap one to add a frame, stickers or a few words.' : 'Any photo you take that isn’t for a page lands here.'}</p><ul class="pols wide">${s.slice().reverse().map((u, k) => `<li class="pol has r${k % 4}${u.k.endsWith('_d') ? ' deco' : ''}"><img src="${u.img}" alt="Snapshot ${s.length - k}"></li>`).join('')}</ul>`; }
}
