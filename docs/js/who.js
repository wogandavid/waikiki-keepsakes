// Who's playing: pick a player, add one, rename, start over or delete, and save a copy or bring one in.
import { PAGES } from './book.js';
import { KINDS } from './finds.js';
import { pack, unpack, fileName } from './move.js';
const HOME = 'wogandavid.github.io/waikiki-keepsakes', inClaude = () => !!window.claude?.use;
const phone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, installed = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), tidy = s => s.replace(/\s+/g, ' ').trim().slice(0, 16);
export class Who {
  constructor(S) {
    this.S = S; this.el = $('who'); this.edit = null; this.adding = false; this.bringing = false; this.msg = ''; this.sure = null; const sv = S.saves;
    sv.changed = () => { if (this.isOpen) this.draw(); this.note(); }; sv.swap = p => { S.play.wear(p.d); };
    if (inClaude()) window.claude.use('downloads').then(d => { this.files = d; }, () => { });
    this.el.addEventListener('change', async e => { if (e.target.id !== 'whofile') return; const f = e.target.files[0]; if (!f) return; try { this.take(await f.text()); } catch { this.tell('That file couldn’t be opened.'); } });
    this.el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = sv.L.find(p => p.id === b.dataset.id), k = b.dataset.k; if (k !== this.sure?.k) this.sure = null; if (this.msg && k !== 'copy') this.tell('');
      if (k === 'play') this.done(p); else if (k === 'edit') { this.edit = this.edit === p.id ? null : p.id; this.draw(); } else if (k === 'new') { this.adding = true; this.draw(); $('whoname').focus(); $('whoname').select(); } else if (k === 'copy') this.give(p); else if (k === 'bring') { this.bringing = true; this.draw(); } else if (k === 'back') { if (this.bringing) { this.bringing = false; this.draw(); } else if (this.adding && sv.L.length) { this.adding = false; this.draw(); } else this.close(); }
      else if (k === 'reset' || k === 'del') { if (this.sure?.k !== k) { this.sure = { k }; b.textContent = k === 'reset' ? 'Tap again to clear every page' : 'Tap again to delete'; b.classList.add('main'); return; } this.sure = null; if (k === 'reset') { sv.reset(p); this.edit = null; this.draw(); } else { const was = p === sv.cur; if (was) sv.cur = null; sv.remove(p).catch(() => { }); this.edit = null; this.adding = !sv.L.length; if (was) this.must = true; this.draw(); } } });
    this.el.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'whonew') { const n = tidy($('whoname').value) || 'Player'; this.done(sv.add(n)); } else if (e.target.id === 'whobring') this.take($('whopaste').value); else this.rename(sv.L.find(p => p.id === e.target.dataset.id)); });
  }
  get isOpen() { return !this.el.hidden; }
  rename(p) { const v = tidy(this.el.querySelector('#whore')?.value ?? ''); if (v && p) this.S.saves.rename(p, v); this.edit = null; this.draw(); this.note(); }
  tell(t) { this.msg = t; const n = $('whonote'); if (n) n.textContent = t || this.status; }
  get status() { const sv = this.S.saves; return !sv.settled && !this.late && sv.cloud.state === 'wait' ? 'Looking for saved games…' : sv.where; }
  // a copy of a player: a file where the browser allows one, otherwise text to paste
  async give(p) {
    const text = pack(p), name = fileName(p);
    if (this.files) { try { await this.files.save({ filename: name, data: text }); return this.tell(`Saved as ${name}. To move ${p.name}, open ${HOME} and choose “Bring in a saved player”.`); } catch (e) { if (e?.code === 'declined') return this.tell('Nothing was saved.'); } }
    if (inClaude()) return this.copy(p, text);
    const file = new File([text], name, { type: 'application/json' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return this.tell('Copy saved. Keep it somewhere safe.'); } catch (e) { if (e?.name === 'AbortError') return this.tell('Nothing was saved.'); } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); this.tell(`Saved as ${name}, in your downloads.`);
  }
  async copy(p, text) {
    let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;font-size:16px'; this.el.append(t); t.select(); t.setSelectionRange(0, text.length); try { ok = document.execCommand('copy'); } catch { } t.remove(); }
    this.tell(ok ? `${p.name} is copied. Open ${HOME}, choose “Bring in a saved player” and paste.` : 'This browser won’t let the game copy. Try again in Safari or Chrome.');
  }
  take(text) { let p; try { p = unpack(text); } catch (e) { return this.tell(e.message); } const q = this.S.saves.take(p); this.bringing = this.adding = false; this.edit = null; this.msg = `${q.name} is here, with everything they had.`; this.draw(); }
  // `then` runs once somebody is chosen; `must` keeps the card up until then
  open(then, must) { const sv = this.S.saves; this.then = then; this.must = must; this.edit = null; this.msg = ''; this.bringing = false; this.adding = !sv.L.length; this.el.hidden = false; this.draw(); this.S.onBook?.(true); if (!sv.settled) { this.late = false; setTimeout(() => { this.late = true; if (this.isOpen) this.draw(); }, 10000); } this.el.querySelector(this.adding ? '#whogo' : '[data-k=play]')?.focus({ preventScroll: true }); }
  done(p) { const { S } = this, sv = S.saves, same = p === sv.cur; sv.pick(p); if (!same) S.play.wear(p.d, true); this.must = false; this.note(); this.close(); }
  close() { if (this.must) return; this.el.hidden = true; document.activeElement?.blur?.(); this.S.onBook?.(false); const f = this.then; this.then = null; this.S.sound.burst?.('page'); f?.(); }
  note() { const sv = this.S.saves, b = $('players'); b.textContent = sv.cur ? `Playing as ${sv.cur.name}` : 'Players'; $('savedat').textContent = sv.where; }
  line(p) { const b = p.d, n = PAGES.filter(q => !q.soon && q.tasks.filter(t => !t.extra).every(t => b.done[t.id]) && b.keep[q.keep]).length, t = Object.keys(b.done).length, f = Object.keys(b.keep).length, ph = Object.keys(b.photos).length + b.snaps.length; return !t && !f && !ph && !Object.keys(b.finds).length ? 'Just arrived' : [n ? `${n} ${n > 1 ? 'pages' : 'page'} finished` : `${t} ${t === 1 ? 'thing' : 'things'} done`, ph ? `${ph} ${ph > 1 ? 'photos' : 'photo'}` : ''].filter(Boolean).join(', '); }
  draw() {
    const sv = this.S.saves; if (this.bringing) return this.drawBring(); const keep = $('whoname')?.value; if (this.adding && sv.L.length && !this.asked && keep === '') this.adding = false; // a saved player has just turned up
    if (this.adding && $('whonew')) { $('whonote').textContent = this.msg || this.status; return; }
    $('whocard').innerHTML = this.adding ? `<h2 id="whot">${sv.L.length ? 'New player' : 'Who’s playing?'}</h2><p class="sub">Your scrapbook, photos and finds are kept under this name.</p><form id="whonew" autocomplete="off"><label for="whoname">Name</label><input id="whoname" type="text" maxlength="16" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Your name"><button id="whogo" class="btn main" type="submit">Let’s go</button></form>`
      : `<h2 id="whot">Who’s playing?</h2><ul id="wholist">${sv.L.map(p => `<li${this.edit === p.id ? ' class="open"' : ''}><div><button class="pl" data-k="play" data-id="${esc(p.id)}"><i>${esc([...p.name][0] ?? '?')}</i><span><b>${esc(p.name)}</b>${this.line(p)}</span></button><button class="ed" data-k="edit" data-id="${esc(p.id)}" aria-expanded="${this.edit === p.id}" aria-label="Edit ${esc(p.name)}">${this.edit === p.id ? 'Close' : 'Edit'}</button></div>${this.edit === p.id ? `<form data-id="${esc(p.id)}" autocomplete="off"><label for="whore">Name</label><span><input id="whore" type="text" maxlength="16" autocapitalize="words" autocorrect="off" spellcheck="false" value="${esc(p.name)}"><button class="btn" type="submit" data-k="name" data-id="${esc(p.id)}">Rename</button></span><button class="btn" type="button" data-k="copy" data-id="${esc(p.id)}"${sv.settled ? '' : ' disabled'}>Save a copy</button><button class="btn" type="button" data-k="reset" data-id="${esc(p.id)}">Start over</button><button class="btn" type="button" data-k="del" data-id="${esc(p.id)}">Delete player</button></form>` : ''}</li>`).join('')}</ul><button class="btn wide" data-k="new">New player</button>`;
    $('whocard').insertAdjacentHTML('beforeend', '<button class="btn wide" data-k="bring">Bring in a saved player</button>');
    if (!this.must || this.adding && sv.L.length) $('whocard').insertAdjacentHTML('beforeend', `<button class="btn wide" data-k="back">${this.adding && sv.L.length ? 'Back' : 'Back to the beach'}</button>`);
    $('whocard').insertAdjacentHTML('beforeend', `<p id="whonote" class="tip" role="status">${esc(this.msg || this.status)}</p>${this.adding && !sv.L.length && phone && !inClaude() && !installed() ? '<p class="tip"><b>On iPhone or iPad:</b> before you start, tap Share, then Add to Home Screen, and play from there. Your progress is safer and the game fills the screen.</p>' : ''}`); this.asked = this.adding && sv.L.length > 0; }
  drawBring() {
    if ($('whobring')) { $('whonote').textContent = this.msg; return; }
    $('whocard').innerHTML = `<h2 id="whot">Bring in a saved player</h2><p class="sub">Where you played before, open Players, tap Edit, then Save a copy. Then open that copy here.</p><form id="whobring" autocomplete="off"><label class="btn main" for="whofile">Choose the file</label><input id="whofile" class="vh" type="file" accept=".json,application/json,text/plain"><label for="whopaste">Or paste it</label><textarea id="whopaste" rows="2" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea><button class="btn" type="submit" data-k="read">Use what I pasted</button></form><button class="btn wide" data-k="back">Back</button><p id="whonote" class="tip" role="status"></p>`;
  }
}
