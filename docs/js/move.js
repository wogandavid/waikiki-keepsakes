// Moving a player: a copy to keep or to carry to another browser, and reading one back in.
import { upgrade } from './saves.js';
const GAME = 'waikiki-keepsakes', IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, KEY = /^[A-Za-z0-9_-]{1,40}$/;
const num = (v, d, lo = 0, hi = 1e6) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
const map = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => KEY.test(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v !== undefined)), count = v => v === true ? 1 : Number.isFinite(v) ? num(v) : undefined, img = v => typeof v === 'string' && IMG.test(v) ? v : undefined;

export const pack = p => JSON.stringify({ game: GAME, v: 1, player: { id: p.id, name: p.name, saved: p.saved, epoch: p.epoch, d: p.d } });
export const fileName = p => `waikiki-keepsakes-${p.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'player'}.json`;
// The file may have been through anything on its way here, so only what the game itself writes gets through.
export function unpack(text) {
  let o; try { o = JSON.parse(text.trim()); } catch { throw new Error('That isn’t a complete player copy. Save or copy it again, then retry.'); }
  const p = o?.player; if (o?.game !== GAME || !p?.d || typeof p.d !== 'object' || Array.isArray(p.d)) throw new Error('That file isn’t a Waikīkī Keepsakes player.'); if (!(o.v <= 1)) throw new Error('That copy is from a newer version of the game. Reload this page and try again.');
  const d = upgrade({ done: map(p.d.done, count), finds: map(p.d.finds, count), keep: map(p.d.keep, count), goods: map(p.d.goods, count), had: map(p.d.had, count), photos: map(p.d.photos, img), snaps: (Array.isArray(p.d.snaps) ? p.d.snaps : []).filter(s => KEY.test(s?.k) && img(s.img)).slice(-24).map(s => ({ k: s.k, img: s.img })), target: num(p.d.target, 150, -180, 400), coins: num(p.d.coins, 20) });
  for (const k of ['worn', 'dress', 'specs', 'way']) if (KEY.test(p.d[k] ?? '')) d[k] = p.d[k]; if (p.d.dived) d.dived = 1; const t = Date.now();
  return { id: /^p[a-z0-9]{4,24}$/.test(p.id) ? p.id : null, name: String(p.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Player', saved: num(p.saved, t, 1, t), epoch: num(p.epoch, t, 1, t), d };
}
