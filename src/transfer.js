// Two kinds of files. A game file holds one history and can be shared. A transfer file holds the player themselves.
import * as M from './model.js';
import { disk, under, localGames, ls, rid, firebase, firebaseReady, createRoom, importLog, explain } from './store.js';
import { savedCode, readCode } from './identity.js';

export const APP = 'microscope-table';
export const saveFile = (name, text, type = 'application/json') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const slug = t => (M.fold(t || 'history').replace(/[^a-z0-9]+/g, '-').slice(0, 50) || 'history').replace(/^-|-$/g, '') || 'history';

// ----- game file -----
/** One history: cards, worldbuilding, images and the list of changes. Player accounts, the invitation, chat and private notes stay out. */
export async function gameFile(store) {
  const { members, invite, hostUid, managers, banned, chat, session, push, ...game } = store.game, media = {};
  for (const e of M.vals(game.codex)) for (const m of M.vals(e.media)) if (m.type === 'image') { const d = await store.getMedia(m.id).catch(() => null); if (d) media[m.id] = d; }
  const log = []; for (const e of await store.log().catch(() => [])) log.push({ by: e.by, at: e.at, items: e.items, more: e.more, p: e.d ? await store.details(e).catch(() => null) : null });
  const out = { game: { ...game, mode: 'solo' }, me: store.pid, log, media };
  let text = JSON.stringify(out); // account ids become plain p1, p2 and so on
  if (store.kind === 'cloud') [...new Set([...Object.keys(game.players || {}), ...Object.keys(members || {}), ...Object.keys(managers || {}), ...Object.keys(banned || {}), hostUid, ...log.map(e => e.by)])].filter(u => u && u.length > 15).forEach((u, i) => { text = text.replaceAll(u, 'p' + (i + 1)); });
  return `{"app":"${APP}","kind":"game","v":3,${text.slice(1)}`;
}
/** Reads a game file, also the "full copy" of older versions. */
export function readGame(d) {
  if (d?.app !== APP || !d.game?.periods || !d.game.players) return null;
  const { members, hostUid, invite, managers, banned, session, chat, push, ...game } = d.game;
  return { game, me: d.me || members?.local?.pid || M.vals(members)[0]?.pid || Object.keys(game.players)[0], log: Array.isArray(d.log) ? d.log : [], media: d.media || {} };
}
/** Opens a separate copy, alone or as a new shared table. `as` is the old player you were, or null for a new one. */
export async function openGame(f, { shared, as, name }) {
  const seated = M.seats(f.game).map(p => p.id), alone = seated.length <= 1 && !shared && as;
  const build = uid => {
    let text = JSON.stringify({ g: f.game, log: f.log }); const me = shared ? uid : as || rid(8);
    if (shared && as) text = text.replaceAll(JSON.stringify(as), JSON.stringify(uid));
    const { g, log } = JSON.parse(text), players = { ...g.players }; for (const p in players) players[p] = p === me ? { ...players[p], left: null } : { ...players[p], left: true };
    if (!players[me]) players[me] = { name: name || 'You', color: M.PLAYER_COLORS[0], ord: 1 }; if (name) players[me] = { ...players[me], name };
    const s = { ...g, players, mode: shared ? 'table' : 'solo', v: shared ? 2 : 1, hostUid: shared ? uid : 'local', members: shared ? { [uid]: { role: 'player', via: 'host', at: Date.now() } } : { local: { pid: me } }, settings: { extendTwo: true, mood: 5, soloTurns: 3, guide: 'guide', ...g.settings, ...(shared ? { idleMin: g.settings?.idleMin || 60 } : alone ? {} : { oracle: true, legacyCap: Math.min(6, Math.max(3, M.vals(g.legacies).length)) }) } };
    if (!alone) { s.activeScene = null; for (const k in s.scenes) if (M.isLiveScene(s.scenes[k])) s.scenes[k] = { ...s.scenes[k], status: 'moot' }; if (s.turn) s.turn = { round: s.turn.round || 1, lens: me, step: 'focus', i: 0 }; }
    return { s, log };
  };
  const pics = Object.entries(f.media).filter(([, v]) => typeof v === 'string' && v.startsWith('data:image/'));
  if (shared) {
    let log = []; const id = await createRoom(uid => { const b = build(uid); log = b.log; return b.s; }), { D, db } = await firebase();
    for (const [k, v] of pics) await D.set(D.ref(db, `media/${id}/${k}`), v).catch(() => {});
    await importLog(id, log.slice(0, 1000).filter(e => e?.by && e.at <= Date.now() && Array.isArray(e.items))).catch(() => {}); return '/r/' + id;
  }
  const id = rid(10), { s, log } = build(); for (const [k, v] of pics) await disk.set('media', id + '/' + k, v);
  for (const e of log) if (e?.at && Array.isArray(e.items)) { const k = `${id}/${String(e.at).padStart(15, '0')}-${rid(4)}`; await disk.set('log', k, { id: k, by: e.by, at: e.at, items: e.items, more: e.more, d: !!e.p, p: e.p }); }
  await disk.set('games', id, { id, updatedAt: Date.now(), game: s }); return '/g/' + id;
}

/** A new game out of one or two Periods of the open one. */
export async function openSpawn(store, spec, { shared, name }) {
  const g = store.game, f = M.spawnGame(g, spec), same = shared === !M.isSolo(g), media = {};
  for (const e of M.vals(f.game.codex)) for (const m of M.vals(e.media)) if (m.type === 'image') { const d = await store.getMedia(m.id).catch(() => null); if (d) media[m.id] = d; }
  return openGame({ ...f, game: { ...f.game, phase: shared ? 'lobby' : 'setup', settings: same ? g.settings : M.defaults(!shared) }, log: [], media }, { shared, as: f.me, name });
}

// ----- transfer file -----
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const keyOf = async (pw, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
/** Everything this device holds: the player key (and with it every seat and host right), solo histories, images, changes and unsaved texts. */
export async function transferFile(password) {
  const solo = []; for (const x of await localGames()) { const media = {}; for (const e of M.vals(x.game.codex)) for (const m of M.vals(e.media)) { const d = await disk.get('media', x.id + '/' + m.id); if (d) media[m.id] = d; } solo.push({ ...x, media, log: await under('log', x.id + '/') }); }
  const drafts = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('mscope:art:')) drafts[k] = localStorage.getItem(k); }
  const body = JSON.stringify({ code: savedCode(), rooms: ls.get('rooms', []), name: ls.get('name'), theme: ls.get('theme'), solo, drafts }), head = { app: APP, kind: 'transfer', v: 1, warning: 'Do not share this file with anyone. Whoever opens it becomes you.' };
  if (!password) return JSON.stringify({ ...head, body: JSON.parse(body) });
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(password, salt), new TextEncoder().encode(body)));
  return JSON.stringify({ ...head, salt: b64(salt), iv: b64(iv), data: b64(data) });
}
export const isTransfer = d => d?.app === APP && d.kind === 'transfer';
export async function openTransfer(d, password) {
  if (d.body) return d.body;
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(d.iv) }, await keyOf(password || '', un64(d.salt)), un64(d.data)))); } catch { throw new Error('bad-password'); }
}
/** Brings the solo histories in first, then becomes the player. Nothing that is already here is overwritten. */
export async function applyTransfer(b, { player }) {
  let added = 0; const have = Object.fromEntries((await localGames()).map(x => [x.id, x]));
  for (const x of Array.isArray(b.solo) ? b.solo : []) {
    if (!x?.game?.periods) continue; const old = have[x.id]; if (old && old.updatedAt === x.updatedAt) continue;
    const id = old ? rid(10) : String(x.id).replace(/[^\w-]/g, '') || rid(10);
    for (const k in x.media || {}) await disk.set('media', id + '/' + k, x.media[k]); for (const e of x.log || []) { const k = id + '/' + String(e.id).split('/').pop(); await disk.set('log', k, { ...e, id: k }); }
    await disk.set('games', id, { id, updatedAt: x.updatedAt, game: x.game }); added++;
  }
  for (const k in b.drafts || {}) if (k.startsWith('mscope:art:') && localStorage.getItem(k) == null) try { localStorage.setItem(k, b.drafts[k]); } catch { /* full */ }
  if (b.name && !ls.get('name')) ls.set('name', b.name); if (b.theme && !ls.get('theme')) ls.set('theme', b.theme);
  let error = null; if (player && b.code && readCode(b.code)) { if (!firebaseReady()) error = 'nofb'; else try { await (await firebase()).useCode(b.code); } catch (e) { error = explain(e); } }
  return { added, error };
}
