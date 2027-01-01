// Players and their scrapbooks. Every change goes to this browser at once; signed in to Claude, it also goes to a private
// space that only that account can read, so a player survives updates and turns up on other devices.
const LIST = 'waikiki.players', SAVE = 'waikiki.save.', OLD = 'waikiki.keepsakes', SHOTS = 24;
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
const wait = ms => new Promise(r => setTimeout(r, ms)), clone = o => JSON.parse(JSON.stringify(o)), stamp = () => Date.now();
export const blank = () => ({ v: 2, done: {}, finds: {}, photos: {}, snaps: [], keep: {}, target: 150, coins: 20, goods: {}, had: {} });
// older saves gain whatever has been added since; nothing in them is thrown away
export function upgrade(d) { const o = { ...blank(), ...(d ?? {}) }; o.v = 2; for (const k of ['done', 'finds', 'photos', 'keep', 'goods', 'had']) if (!o[k] || typeof o[k] !== 'object') o[k] = {}; if (!Array.isArray(o.snaps)) o.snaps = []; if (!(o.coins >= 0)) o.coins = 20; o.snaps = o.snaps.map((s, i) => typeof s === 'string' ? { k: 's' + (1000 + i), img: s } : s).filter(s => s?.img); return o; }
const light = d => ({ ...d, photos: {}, snaps: [] });
// two copies of one player: the later one decides what is in the bag; pages, keepsakes and photos from both are kept
export function merge(a, b) {
  if (!a || !b) return a ?? b; if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b; const [n, o] = a.saved >= b.saved ? [a, b] : [b, a], d = { ...n.d }; for (const k of ['done', 'keep', 'photos', 'had']) d[k] = { ...o.d[k], ...n.d[k] }; d.finds = { ...Object.fromEntries(Object.keys(o.d.finds).map(k => [k, 0])), ...n.d.finds }; const S = new Map([...o.d.snaps, ...n.d.snaps].map(s => [s.k, s])); d.snaps = [...S.values()].sort((x, y) => x.k < y.k ? -1 : 1).slice(-SHOTS); return { ...n, d };
}
class Disk { // IndexedDB holds everything; localStorage holds a copy without the photos, which is written instantly
  async open() { this.db = await Promise.race([new Promise(r => { try { const q = indexedDB.open('waikiki', 1); q.onupgradeneeded = () => q.result.createObjectStore('saves', { keyPath: 'id' }); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); } catch { r(null); } }), wait(2500).then(() => null)]); }
  run(mode, f) { return new Promise(r => { if (!this.db) return r(null); try { const t = this.db.transaction('saves', mode), q = f(t.objectStore('saves')); t.oncomplete = () => r(q?.result ?? true); t.onerror = t.onabort = () => r(null); } catch { r(null); } }); }
  async all() { const A = await this.run('readonly', s => s.getAll()) || []; const m = new Map((Array.isArray(A) ? A : []).map(p => [p.id, p])); for (const h of ls.get(LIST) ?? []) { const q = ls.get(SAVE + h.id); if (q?.d) m.set(h.id, merge(m.get(h.id), { ...q, d: upgrade(q.d) })); } return [...m.values()].map(p => ({ ...p, d: upgrade(p.d) })); }
  head(L) { ls.set(LIST, L.map(p => ({ id: p.id, name: p.name }))); }
  quick(p) { ls.set(SAVE + p.id, { ...p, d: light(p.d) }) || ls.del(SAVE + p.id); }
  async put(p) { if (await this.run('readwrite', s => s.put(clone(p)))) return true; const q = clone(p); for (;;) { if (ls.set(SAVE + p.id, q)) return true; if (!q.d.snaps.length) return false; q.d.snaps.shift(); } }
  async del(id) { ls.del(SAVE + id); await this.run('readwrite', s => s.delete(id)); }
}
class Cloud { // the signed-in viewer's own corner of the artifact's database
  constructor() { this.state = 'wait'; this.sent = {}; this.ready = this.open(); }
  async open() {
    try { const c = window.claude; if (!c?.use) { this.state = 'none'; return false; } const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = await user?.id?.(); if (!db || !id) { this.state = 'none'; return false; } this.db = db; this.root = 'data/users/' + id; const s = await db.collection(this.root).get(); this.rows = s.docs.map(q => ({ id: q.id, ...clone(q.data()) })).filter(q => q.kind === 'player' || q.kind === 'gone'); this.state = 'on'; return true; } catch (e) { console.warn('saves', e); this.state = 'none'; return false; }
  }
  photos(pid) { return this.db.collection(`${this.root}/${pid}/photos`); }
  async full(row) { const p = { id: row.id, name: row.name, saved: row.saved, epoch: row.epoch, d: upgrade(row.d) }, s = await this.photos(row.id).get(), had = this.sent[row.id] = new Set(); for (const q of s.docs) { const f = q.data(); if (f.epoch !== row.epoch) continue; had.add(q.id); if (f.snap) p.d.snaps.push({ k: f.k, img: f.img }); else p.d.photos[f.k] = f.img; } p.d.snaps.sort((a, b) => a.k < b.k ? -1 : 1); p.d.snaps = p.d.snaps.slice(-SHOTS); return p; }
  async put(p) { // new photos first, each in a document of its own, then the page that refers to them
    const had = this.sent[p.id] ??= new Set(), C = this.photos(p.id), want = new Map([...Object.entries(p.d.photos).map(([k, img]) => [k + '-' + p.epoch, { k, img, epoch: p.epoch }]), ...p.d.snaps.map(s => [s.k + '-' + p.epoch, { k: s.k, img: s.img, epoch: p.epoch, snap: 1 }])]); for (const [k, v] of want) if (!had.has(k)) { await C.doc(k).set(v); had.add(k); } await this.db.doc(`${this.root}/${p.id}`).set({ kind: 'player', name: p.name, saved: p.saved, epoch: p.epoch, d: light(p.d) }); for (const k of [...had]) if (!want.has(k)) { await C.doc(k).delete(); had.delete(k); } }
  async del(id) { const s = await this.photos(id).get(); for (const q of s.docs) await this.photos(id).doc(q.id).delete(); await this.db.doc(`${this.root}/${id}`).set({ kind: 'gone', saved: stamp() }); delete this.sent[id]; }
}
export class Saves {
  constructor() { this.L = []; this.cur = null; this.disk = new Disk(); this.cloud = new Cloud(); this.q = Promise.resolve(); this.changed = null; this.ready = this.load(); this.settled = false; this.joined = Promise.race([this.ready.then(() => this.cloud.ready).then(ok => ok && this.join()), wait(60000)]).catch(e => { console.warn('saves', e); this.cloud.state = 'none'; }).then(() => { this.settled = true; this.changed?.(); }); }
  async load() {
    await this.disk.open(); this.L = await this.disk.all(); const old = ls.get(OLD); // the scrapbook from before there were players
    if (old?.done) { const p = { id: 'p' + stamp().toString(36), name: 'Player', saved: stamp(), epoch: stamp(), d: upgrade(old) }; ls.del(OLD); if (await this.disk.put(p)) this.L.push(p); else ls.set(OLD, old); } this.sort(); this.changed?.();
  }
  async join() { const both = new Set(); // bring together what this browser has and what the account has
    for (const r of this.cloud.rows) { const i = this.L.findIndex(p => p.id === r.id), mine = this.L[i]; if (r.kind === 'gone') { if (mine && mine !== this.cur && mine.saved <= r.saved) { this.L.splice(i, 1); this.disk.del(r.id); } continue; } const theirs = await this.cloud.full(r), m = merge(mine, theirs); if (mine) { const same = mine === this.cur; if (mine.saved !== theirs.saved) both.add(mine); Object.assign(mine, m); if (same) this.swap?.(mine); } else this.L.push(m); await this.disk.put(mine ?? m); }
    this.sort(); for (const p of this.L) { const r = this.cloud.rows.find(r => r.id === p.id); if (!r || both.has(p) || r.saved !== p.saved || r.epoch !== p.epoch) this.push(p); }
  }
  sort() { const l = ls.get('waikiki.last'); this.L.sort((a, b) => (b.id === l) - (a.id === l) || b.saved - a.saved); this.disk.head(this.L); }
  // ---- what the game calls
  add(name) { navigator.storage?.persist?.().catch(() => { }); const t = stamp(), p = { id: 'p' + t.toString(36) + (Math.random() * 1296 | 0).toString(36), name, saved: t, epoch: t, d: blank() }; this.L.unshift(p); this.disk.head(this.L); this.touch(p); return p; }
  // a player carried over from elsewhere. Same scrapbook as one already here: the two are joined. Started over since: it comes in beside it, so nothing is overwritten
  take(p) {
    const was = this.L.find(q => q.id === p.id); if (was && was.epoch === p.epoch) { Object.assign(was, { d: merge(was, p).d }); if (was === this.cur) this.swap?.(was); this.touch(was); this.flush(); return was; }
    const q = { ...p, id: was || !p.id ? 'p' + stamp().toString(36) + (Math.random() * 1296 | 0).toString(36) : p.id }; this.L.unshift(q); this.disk.head(this.L); this.touch(q); this.flush(); return q;
  }
  pick(p) { this.cur = p; ls.set('waikiki.last', p.id); return p; }
  touch(p = this.cur) { if (!p) return; p.saved = stamp(); this.disk.quick(p); (this.due ??= new Set()).add(p); this.tm ??= setTimeout(() => this.flush(), 2500); }
  flush() { clearTimeout(this.tm); this.tm = null; const D = [...(this.due ?? [])]; this.due?.clear(); for (const p of D) { this.q = this.q.then(() => this.disk.put(p)); this.push(p); } return this.q; }
  push(p) { const c = this.cloud; if (c.state !== 'on') return; this.q = this.q.then(() => this.L.includes(p) ? c.put(p) : null).then(() => { c.miss = 0; }, e => { console.warn('saves', e); c.miss = (c.miss ?? 0) + 1; if (c.miss > 2) { c.state = 'none'; this.changed?.(); } else setTimeout(() => this.push(p), 6000 * c.miss); }); }
  rename(p, name) { p.name = name; this.disk.head(this.L); this.touch(p); }
  reset(p) { p.epoch = stamp(); p.d = blank(); this.touch(p); if (p === this.cur) this.swap?.(p); }
  async remove(p) { this.L = this.L.filter(q => q !== p); this.due?.delete(p); this.disk.head(this.L); await this.disk.del(p.id); if (this.cloud.state === 'on') { this.q = this.q.then(() => this.cloud.del(p.id)).catch(e => console.warn('saves', e)); } }
  get where() { return this.cloud.state === 'on' ? 'Saved to your Claude account, so it’s there on any device you sign in on.' : this.cloud.state === 'wait' && !this.settled ? 'Looking for saved games…' : 'Saved in this browser only. To back a player up or move them to another device, open Players, tap Edit, then Save a copy.'; }
}
