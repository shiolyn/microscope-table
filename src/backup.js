// Copies this device keeps by itself. They live next to the history, so a mistake or a lost table is not the end of it.
import * as M from './model.js';
import { disk, under, dropUnder } from './store.js';

export const EVERY = 10 * 60000, SOON = 2 * 60000;
const HOUR = 3600000, DAY = 24 * HOUR;
/** Which copies stay: the last 6, then one per hour for a day, one per day for two weeks, one per week for two months. By hand made ones always stay. */
export function keep(list, now = Date.now()) {
  const l = list.slice().sort((a, b) => b.at - a.at), ok = new Set(), seen = new Set();
  l.forEach((b, i) => {
    const age = now - b.at, d = new Date(b.at), slot = age < DAY ? 'h' + Math.floor(b.at / HOUR) : age < 14 * DAY ? 'd' + d.toDateString() : age < 60 * DAY ? 'w' + Math.floor(b.at / (7 * DAY)) : null;
    if (i < 6 || b.why === 'hand') { ok.add(b.id); if (slot) seen.add(slot); } else if (slot && !seen.has(slot)) { seen.add(slot); ok.add(b.id); }
  });
  return ok;
}
const strip = ({ chat, session, push, turnLive, ...g }) => g;
const print = g => { const t = JSON.stringify(strip(g)); let h = 5381, k = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h = (h * 33) ^ c; k = (k * 33) ^ c; } return `${t.length}.${h >>> 0}.${k >>> 0}`; };
const mediaIds = g => M.vals(g.codex).flatMap(e => M.vals(e.media).filter(m => m.type === 'image').map(m => m.id));
const empty = g => !g.bigPicture && !M.has(g.codex) && !M.vals(g.periods).some(p => p.title);

const drop = async id => { await disk.del('backups', id); await disk.del('bgames', id); };
/** Makes a copy, unless nothing changed since the last one. Returns it, or null. */
export async function snapshot(store, why = 'auto') {
  const g = store.game; if (!g || store.stale || store.gone || store.status !== 'ready' || empty(g)) return null;
  const gid = store.id, fp = print(g), l = await list(gid), last = l[0]; if (last?.fp === fp) { if (why === 'hand' && last.why !== 'hand') { last.why = 'hand'; await disk.set('backups', last.id, last); } return why === 'hand' ? last : null; }
  const at = Date.now(), b = { id: `${gid}/${String(at).padStart(15, '0')}`, gid, kind: store.kind, at, why, fp, me: store.pid, by: store.me?.name || null, title: g.name || g.bigPicture || '', n: { periods: M.vals(g.periods).length, events: M.vals(g.events).length, scenes: M.vals(g.scenes).length, pages: M.vals(g.codex).length } };
  await disk.set('bgames', b.id, strip(g)); await disk.set('backups', b.id, b); // apart, so the list can be read without reading every history
  try { navigator.storage?.persist?.(); } catch { /* the browser decides */ }
  const all = [b, ...l], ok = keep(all); for (const x of all) if (!ok.has(x.id)) await drop(x.id);
  await media(store, g).catch(() => {}); return b;
}
/** Images are kept once per history. New ones are fetched one after the other, a few per round. */
async function media(store, g) { let n = 0; for (const id of mediaIds(g)) { const k = store.id + '/' + id; if (await disk.get('bmedia', k)) continue; const d = await store.getMedia(id); if (d) await disk.set('bmedia', k, d); if (++n >= 25 || store.shut) break; } }
export const list = async gid => (gid ? await under('backups', gid + '/') : await disk.all('backups')).sort((a, b) => b.at - a.at);
/** The copy in the form of a game file, ready to be opened. */
export async function toFile(b) {
  const { members, hostUid, invite, managers, banned, session, chat, push, ...game } = await disk.get('bgames', b.id), media = {};
  for (const id of mediaIds(game)) { const d = await disk.get('bmedia', b.gid + '/' + id); if (d) media[id] = d; }
  return { game: { ...game, mode: 'solo' }, me: b.me || M.vals(members)[0]?.pid || Object.keys(game.players || {})[0], log: [], media };
}
export async function remove(b) { await drop(b.id); if (!(await list(b.gid)).length) await dropUnder('bmedia', b.gid + '/'); }

/** Watches a store and copies it now and then. Returns a function that stops it and saves a last copy. */
export function autoBackup(store) {
  let last = 0, seen = null, open = store.live, busy = null, t = 0;
  const run = why => (busy ||= snapshot(store, why).then(b => { if (b) last = Date.now(); store.backedUp = Date.now(); }, () => {}).finally(() => { busy = null; }));
  list(store.id).then(l => { last = Math.max(last, l[0]?.at || 0); }, () => {});
  const look = () => {
    const g = store.game; if (!g || store.stale || g === seen) return; const ended = open && !store.live && store.kind === 'cloud'; open = store.live; seen = g;
    if (ended) return void run('end'); if (!t) t = setTimeout(() => { t = 0; run('auto'); }, Math.max(4000, last + EVERY - Date.now()));
  };
  const hide = () => { if (document.visibilityState === 'hidden' && t && Date.now() - last > SOON) { clearTimeout(t); t = 0; run('auto'); } };
  const off = store.sub(look); document.addEventListener('visibilitychange', hide); look();
  return () => { off(); clearTimeout(t); document.removeEventListener('visibilitychange', hide); if (t) run('auto'); };
}
