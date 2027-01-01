// The card between the title and the beach: what there is to do, how to move, and a tap on any line to head straight there.
import { PAGES } from './book.js';
const $ = i => document.getElementById(i);
const LIST = [
  ['comb', 'Hunt for treasure', 'Follow Moon along the sand to find shells and sea glass.', '<path d="M50 88Q20 74 12 44q4-14 16-12 4-16 22-16t22 16q12-2 16 12-8 30-38 44zM50 84V34M42 82L29 42M58 82l13-40"/>', 'Moon will run ahead and sniff something out. Take the steps down to the sand and follow along.'],
  ['swim', 'Go for a swim', 'Duck under the waves, or lie back and drift.', '<path d="M8 40q14-14 28 0t28 0 28 0M8 64q14-14 28 0t28 0 28 0"/>', 'Take the steps down to the sand and walk straight into the water.'],
  ['turtle', 'Snorkel with turtles', 'Borrow a mask at the striped stand and swim to the red flag.', '<rect x="9" y="34" width="66" height="44" rx="18"/><path d="M34 78l8-12 8 12M90 8v64q0 20-20 20"/>', 'The arrow at the top points to the snorkel stand.'],
  ['shop', 'Visit Hibiscus Mart', 'Trade shells for sand dollars, then spend them.', '<rect x="14" y="36" width="72" height="54" rx="10"/><path d="M33 50V32a17 17 0 0 1 34 0v18"/>', 'The arrow at the top points to the shop, on the lawn past the Moana.'],
  ['canoe', 'Paddle an outrigger', 'Join the crew of the red canoe and ride a wave home.', '<path d="M5 48q45 20 90 0-6 28-32 28H37Q11 76 5 48zM66 12L38 92"/>', 'The arrow at the top points to the red canoe on the sand.'],
  ['shrimp', 'Eat garlic shrimp', 'Barefoot Beach Cafe, toward Diamond Head.', '<path d="M28 36a27 27 0 1 1 16 42M44 78l-24 12M44 78l-22-8M30 32L12 14M36 28L32 6"/>', 'The arrow at the top points to the cafe, down the beach toward Diamond Head.'],
  ['sail', 'Take the sunset sail', 'Climb aboard the yellow catamaran. Moon can come too.', '<path d="M47 10v56H14zM56 24v42h28zM10 77h80q-8 16-24 16H34q-16 0-24-16z"/>', 'The arrow at the top points to the yellow catamaran.'],
  ['hike', 'Hike up Diamond Head', 'A day trip, in time for the sunrise.', '<path d="M4 84L26 40l14 12 26-30 30 62zM66 22v-14l16 6-16 6"/>', ''],
  ['evening', 'Skip to the evening', 'Torches, hula, stars and fireworks.', '<circle cx="34" cy="66" r="20"/><circle cx="52" cy="48" r="12"/><path d="M60 40L84 16M76 10l14 14"/>', ''],
];
export class Welcome {
  constructor(S) { this.S = S; const el = this.el = $('hello'); el.addEventListener('click', e => { const b = e.target.closest('[data-go2]'); if (b) this.close(LIST.find(l => l[0] === b.dataset.go2)); else if (e.target.closest('#hellogo')) this.close(); }); }
  get isOpen() { return !this.el.hidden; }
  // `then` runs when she leaves the card, with a first hint if she picked something
  open(touch, then) {
    const { S } = this, b = S.play.book, away = this.S.play.away; this.then = then;
    $('hellolist').innerHTML = LIST.map(([id, name, text, icon]) => { const p = PAGES.find(p => p.id === id), n = p.tasks.filter(t => b.has(t.id)).length, done = b.finished(id); return `<li><button data-go2="${id}" ${done && id !== 'evening' && id !== 'hike' || away || id === 'evening' && S.evening.on ? 'disabled' : ''}><svg viewBox="0 0 100 100" aria-hidden="true">${icon}</svg><span><b>${name}</b>${text}</span>${done ? '<i class="done">Done</i>' : n ? `<i>${n} of ${p.tasks.length}</i>` : ''}</button></li>`; }).join('');
    $('hellohow').innerHTML = (touch ? [['Left thumb', 'walk'], ['Run button', 'run. Tap it again to walk'], ['Right thumb', 'look around. Hold it over to keep turning'], ['Camera button', 'take scrapbook photos'], ['Paw button', 'points to Moon. Tap to call her']] : [['W A S D', 'walk. Hold Shift to run, or press R'], ['Drag', 'look around'], ['E', 'use the red button'], ['C', 'take scrapbook photos'], ['F', 'call Moon. Her paw button points to her'], ['I', 'open your bag']]).map(([k, v]) => `<li><b>${k}</b> ${v}</li>`).join('');
    $('hellotip').textContent = away ? 'You can pick another one once you’re back on the sand.' : `${touch ? 'Tap' : 'Click'} one to head that way, or just wander.`; $('hellogo').textContent = then ? 'Start exploring' : 'Back to the beach';
    this.el.hidden = false; this.el.firstElementChild.scrollTop = 0; $('hellogo').focus({ preventScroll: true }); this.S.onBook?.(true);
  }
  close(pick) { if (!this.isOpen) return; this.el.hidden = true; this.S.onBook?.(false); const G = this.S.play, f = this.then; this.then = null; if (pick) { G.book.d.way = pick[0]; G.book.save(); } f?.(); if (pick?.[0] === 'hike') this.S.hike.go(); else if (pick?.[0] === 'evening') this.S.evening.skip(); else if (pick) { G.say(pick[4], 10); G.goal(); } this.S.sound.burst?.('page'); }
}
