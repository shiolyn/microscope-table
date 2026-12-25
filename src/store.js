// State container with two back ends: this browser (solo) or Firebase Realtime Database (shared table).
import { rid, vals, nameOf, roomCode, sessionLive, touchesPlay, mayTouchNote } from './model.js';
import { signIn, useCode, renewCode } from './identity.js';
import { getPath, tidy, applyPatch } from './tree.js';
import { diff, merge, quiet, overflow, lostMedia, restore } from './history.js';

// ---------- small helpers ----------
export const ls = {
  get(k, f = null) { try { const v = localStorage.getItem('mscope:' + k); return v == null ? f : JSON.parse(v); } catch { return f; } },
  set(k, v) { try { v == null ? localStorage.removeItem('mscope:' + k) : localStorage.setItem('mscope:' + k, JSON.stringify(v)); } catch { /* storage blocked: keep going */ } },
};
// ---------- IndexedDB (falls back to memory when blocked) ----------
// Two databases, because adding a store to an open one is blocked by every other tab that has it open.
const DB = { games: 'microscope-table', media: 'microscope-table', log: 'microscope-extra', rooms: 'microscope-extra', backups: 'microscope-backup', bgames: 'microscope-backup', bmedia: 'microscope-backup' };
const dbs = {}, mem = { games: new Map(), media: new Map(), log: new Map(), rooms: new Map(), backups: new Map(), bgames: new Map(), bmedia: new Map() };
const idb = store => (dbs[DB[store]] ||= new Promise(res => {
  try {
    const r = indexedDB.open(DB[store], 1);
    r.onupgradeneeded = () => { for (const k in DB) if (DB[k] === DB[store]) r.result.createObjectStore(k); };
    r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
  } catch { res(null); }
}));
async function kv(store, mode, fn) {
  const db = await idb(store); if (!db) return null;
  return new Promise((res, rej) => { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q?.result ?? null); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
}
export const disk = {
  async ok() { return !!(await idb('games')); },
  async get(s, k) { return (await idb(s)) ? kv(s, 'readonly', o => o.get(k)) : mem[s].get(k) ?? null; },
  async set(s, k, v) { return (await idb(s)) ? kv(s, 'readwrite', o => o.put(v, k)) : void mem[s].set(k, v); },
  async del(s, k) { return (await idb(s)) ? kv(s, 'readwrite', o => o.delete(k)) : void mem[s].delete(k); },
  async all(s) { return (await idb(s)) ? (await kv(s, 'readonly', o => o.getAll())) || [] : [...mem[s].values()]; },
};
const range = (s, pre, fn) => kv(s, 'readwrite', o => fn(o, IDBKeyRange.bound(pre, pre + '\uffff')));
/** Everything whose key starts with a prefix, in key order. */
export const under = async (s, pre) => ((await idb(s)) ? range(s, pre, (o, r) => o.getAll(r)) : [...mem[s]].filter(([k]) => k.startsWith(pre)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, v]) => v));
export const dropUnder = async (s, pre) => { if (await idb(s)) await range(s, pre, (o, r) => o.delete(r)); else for (const k of [...mem[s].keys()]) if (k.startsWith(pre)) mem[s].delete(k); };
export const localGames = async () => (await disk.all('games')).sort((a, b) => b.updatedAt - a.updatedAt);

// ---------- base store ----------
class Base {
  constructor(id) { this.id = id; this.game = null; this.status = 'loading'; this.peers = {}; this.cursors = {}; this.lasers = {}; this.laserSubs = new Set(); this.mine = {}; this.subs = new Set(); this.cursorSubs = new Set(); this.undos = []; this.redos = []; this.act = null; this.fresh = 0; this.since = 0; }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); }
  emit() { this.subs.forEach(f => f()); }
  get cid() { return this.uid; }
  /** May this device change cards right now? */
  get canPlay() { return !!this.pid; }
  allowed() { return true; }
  /** Host or trusted player: may change settings and sessions. In a solo history that is always you. */
  get runs() { return !!this.pid; }
  /** The maker, the people they allow, and admins may change a drawing or note. */
  mayTouch(n) { return n.private ? true : this.canPlay && (this.runs || mayTouchNote(this.game, this.pid, n)); }
  get isHost() { return true; }
  get live() { return true; }
  lockOf() { return null; }
  /** May this device change anything at all? Not while it only shows a saved copy. */
  get canWrite() { return !!this.pid && !this.stale; }
  get pid() { return this.game?.members?.[this.uid]?.pid || null; }
  get me() { return this.pid ? { ...this.game.players?.[this.pid], id: this.pid } : null; }
  inverse(patch) { const inv = {}; for (const p in patch) inv[p] = getPath(this.game, p) ?? null; return inv; }
  commit(patch, { undo = true, back } = {}) {
    if (!this.allowed(patch)) return Promise.resolve(false);
    if (undo) { this.undos.push([this.inverse(patch), patch]); if (this.undos.length > 60) this.undos.shift(); this.redos = []; }
    return this.put(patch, back);
  }
  // ----- the list of changes -----
  /** Saves a patch together with its line in the list of changes. Typing is gathered for a few seconds first. */
  put(patch, back) {
    const e = diff(this.game, patch); if (!e) return this.write(patch); if (back) e.items.forEach(i => (i.back = true));
    if (back || !quiet(e)) { this.flushLog(); return this.write(patch, e); }
    const m = this.typing && merge(this.typing, e); if (m) this.typing = m; else { this.flushLog(); this.typing = e; }
    clearTimeout(this.typingT); const now = Date.now(); this.typingFrom ||= now; if (now - this.typingFrom > 60000) this.flushLog(); else this.typingT = setTimeout(() => this.flushLog(), 5000);
    return this.write(patch);
  }
  flushLog() { clearTimeout(this.typingT); const e = this.typing; this.typing = null; this.typingFrom = 0; if (e && !e.none) this.addLog(e); }
  /** Puts an old state back. Returns what stood in the way, if anything did. */
  async bringBack(p) { const r = restore(this.game, p); if (r.needs.length || !Object.keys(r.patch).length) return r; r.done = (await this.commit(r.patch, { back: true })) !== false; return r; }
  undo() { const u = this.undos.at(-1); if (!u || !this.allowed(u[0])) return !!u; this.undos.pop(); this.redos.push([this.inverse(u[0]), u[0]]); this.put(u[0]); return true; }
  redo() { const u = this.redos.at(-1); if (!u || !this.allowed(u[0])) return !!u; this.redos.pop(); this.undos.push([this.inverse(u[0]), u[0]]); this.put(u[0]); return true; }
  setAct(act) { if (JSON.stringify(act) === JSON.stringify(this.act)) return; this.act = act; this.pushPresence(); this.emit(); }
  /** Shows the others which card or page this player has in front of them. */
  setSel(sel) { if (sel === this.sel) return; this.sel = sel; this.pushPresence(); }
  pushPresence() {} moveCursor() {} laser() {} close() {}
}

// ---------- solo / this browser ----------
export class LocalStore extends Base {
  constructor(id) { super(id); this.kind = 'local'; this.uid = 'local'; this.connected = true; }
  async open(initial) {
    this.game = initial || (await disk.get('games', this.id))?.game || null;
    this.status = this.game ? 'ready' : 'missing';
    if (initial) await this.save(true);
    this.flush = () => { this.flushLog(); this.save(true); };
    if (this.game) setTimeout(() => this.tidyLog().catch(() => {}), 3000);
    addEventListener('pagehide', this.flush); document.addEventListener('visibilitychange', this.flush);
    this.emit();
  }
  write(patch, e) { if (e) this.addLog(e); this.game = applyPatch(this.game, patch); this.emit(); clearTimeout(this.t); this.dirty = true; this.t = setTimeout(() => this.save(), 250); return Promise.resolve(); }
  async save(force) {
    if (!this.dirty && !force) return; if (!this.game) return; this.dirty = false;
    try { await disk.set('games', this.id, { id: this.id, updatedAt: Date.now(), game: this.game }); } catch (e) { this.error = 'This browser could not save the history. Export it before you close the page.'; this.emit(); }
  }
  addLog(e) { const at = Date.now(), id = `${this.id}/${String(at).padStart(15, '0')}-${rid(4)}`; return disk.set('log', id, { id, by: this.pid, at, items: e.items, more: e.more, d: !!e.p, p: e.p }).then(() => this.onLog?.(), () => {}); }
  async log() { return (await under('log', this.id + '/')).reverse(); }
  watchLog(n, fn) { const f = () => this.log().then(l => fn(l.slice(0, n), l.length > n)); this.onLog = f; f(); return () => { this.onLog = null; }; }
  async details(e) { return e.p || (await disk.get('log', e.id))?.p || null; }
  async tidyLog() {
    const { drop, slim } = overflow(await this.log());
    for (const e of drop) { for (const m of e.p ? lostMedia(this.game, e.p) : []) await this.delMedia(m); await disk.del('log', e.id); }
    for (const e of slim) if (e.p) await disk.set('log', e.id, { ...e, p: null });
  }
  setPrivateNote(id, n) { return this.commit({ ['notes/' + id]: n }); }
  putMedia(id, data) { return disk.set('media', this.id + '/' + id, data); }
  getMedia(id) { return disk.get('media', this.id + '/' + id); }
  delMedia(id) { return disk.del('media', this.id + '/' + id); }
  close() { this.flush(); removeEventListener('pagehide', this.flush); document.removeEventListener('visibilitychange', this.flush); }
}

// ---------- shared table ----------
let fb;
const conf = () => window.FIREBASE_CONFIG || {};
export const firebaseReady = () => !!(conf().databaseURL && !/PASTE/.test(JSON.stringify(conf())));
/** The address invitations open. The desktop app and local files have no address of their own. */
export const siteUrl = () => (conf().siteUrl || (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|tauri\.)/.test(location.hostname) ? location.href.split('#')[0] : conf().projectId ? `https://${conf().projectId}.web.app/` : location.href.split('#')[0]));
export function firebase() {
  return (fb ||= (async () => {
    const c = conf(), { initializeApp } = await import('firebase/app'), D = await import('firebase/database'), A = await import('firebase/auth');
    const app = initializeApp(c), auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence, A.inMemoryPersistence] });
    if (c.authEmulator) A.connectAuthEmulator(auth, c.authEmulator, { disableWarnings: true });
    if (c.webSocketsOnly) D.forceWebSockets(); // the test server speaks nothing else
    const domain = `${c.projectId}.firebaseapp.com`, user = await signIn(A, auth, domain), db = D.getDatabase(app); ls.set('uid', user.uid);
    return { D, db, uid: user.uid, useCode: t => useCode(A, auth, domain, t).then(u => { ls.set('uid', u.uid); ls.set('rooms', null); return u; }), renewCode: () => renewCode(A, auth, domain) };
  })().catch(e => { fb = null; throw e; }));
}
const NOW = { '.sv': 'timestamp' };
export const DEVICE = (() => { let d = ls.get('device'); if (!d) ls.set('device', (d = rid(6))); return d + rid(3); })(); // a second tab counts as a second device

// ----- the player's own list of tables; it follows the recovery code -----
/** Resolves at once with a connection, else as soon as there is one. */
const online = () => (navigator.onLine === false ? new Promise(r => addEventListener('online', () => r(), { once: true })) : Promise.resolve());
export async function watchRooms(fn) {
  await online(); const { D, db, uid } = await firebase();
  return D.onValue(D.ref(db, 'users/' + uid + '/rooms'), s => { const l = vals(s.val()).filter(r => r.at).sort((a, b) => b.at - a.at); ls.set('rooms', l); fn(l); });
}
export async function forgetRoom(id) { const { D, db, uid } = await firebase(); await D.remove(D.ref(db, `users/${uid}/rooms/${id}`)); }

/** Makes a table with a running session, then its invitation. */
const pack = (e, by, at) => ({ line: { by, at, i: JSON.stringify(e.items), ...(e.more && { more: e.more }), ...(e.p && { d: true }) }, text: e.p && { by, at, p: JSON.stringify(e.p) } });
const unpack = (id, v) => { let items = []; try { items = JSON.parse(v.i); } catch { /* written by a changed page */ } return { ...v, id, items: Array.isArray(items) ? items.filter(x => x && typeof x === 'object') : [] }; };
/** Old lines that came with a game file. They are marked, because their names and dates are only as true as the file. */
export async function importLog(room, list) {
  const { D, db } = await firebase(); let part = {}, size = 0; const send = async () => { if (size) await D.update(D.ref(db), part); part = {}; size = 0; };
  for (const e of list) { const id = rid(12), { line, text } = pack(e, e.by, e.at); part[`history/${room}/${id}`] = { ...line, old: true }; if (text) part[`details/${room}/${id}`] = { ...text, old: true }; size += line.i.length + (text?.p.length || 0) + 200; if (size > 1.5e6) await send(); }
  await send();
}
export async function createRoom(make) {
  const { D, db, uid } = await firebase(), id = rid(20), code = roomCode();
  await D.set(D.ref(db, 'rooms/' + id), tidy({ ...make(uid), invite: code, session: { open: true, by: uid, openedAt: Date.now(), lastAt: NOW } }));
  await D.set(D.ref(db, 'invites/' + code), { room: id });
  return id;
}
/** Follows an invitation. Everybody comes in as a watcher and then takes a seat. */
export async function acceptInvite(code) {
  const { D, db, uid } = await firebase(), v = (await D.get(D.ref(db, 'invites/' + code))).val();
  if (!v?.room) throw new Error('invite-gone');
  const mine = D.ref(db, `rooms/${v.room}/members/${uid}`);
  try { if ((await D.get(mine)).exists()) return v.room; } catch { /* not a member yet, so not readable yet */ }
  try { await D.set(mine, { role: 'watcher', via: code, at: Date.now() }); } catch (e) { throw /permission/i.test(e.message) ? new Error('kept-out') : e; }
  return v.room;
}

export class CloudStore extends Base {
  // `stale` means the page shows the copy this device saved, because the live table has not answered (yet).
  constructor(id) { super(id); this.kind = 'cloud'; this.connected = false; this.offs = []; this.skew = 0; this.locks = {}; }
  path(p) { return p ? this.f.D.ref(this.f.db, p) : this.f.D.ref(this.f.db); }
  now() { return Date.now() + this.skew; }
  get cid() { return this.uid + '_' + DEVICE; }
  get pid() { const g = this.game; return g?.members?.[this.uid]?.role === 'player' && g.players?.[this.uid] && !g.players[this.uid].left ? this.uid : null; }
  get isHost() { return this.game?.hostUid === this.uid; }
  get runs() { return !!this.pid && (this.isHost || !!this.game?.managers?.[this.uid]); }
  get live() { return !!this.game && !this.stale && sessionLive(this.game, this.now()); }
  get canPlay() { return !!this.pid && this.live; }
  allowed(patch) {
    if (this.stale) return this.deny('You are offline. This is a saved copy, so nothing can be changed.');
    if (!this.pid) return this.deny('Take a seat first.');
    if (touchesPlay(patch) && !this.live) return this.deny('No session is running, so the cards are read-only.');
    return true;
  }
  deny(m) { this.error = m; this.emit(); return false; }
  async open() {
    const c = await disk.get('rooms', this.id).catch(() => null);
    if (c && c.uid === ls.get('uid')) { this.uid = c.uid; this.game = c.game; this.mine = c.mine || {}; this.stale = true; this.savedAt = c.at; this.status = 'ready'; this.emit(); setTimeout(() => { if (this.stale) { this.waited = true; this.emit(); } }, 4000); }
    this.keep = () => { this.flushLog(); this.saveCopy(); };
    for (const ev of ['pagehide', 'visibilitychange']) { const t = ev === 'pagehide' ? window : document; t.addEventListener(ev, this.keep); this.offs.push(() => t.removeEventListener(ev, this.keep)); }
    const again = () => { if (!this.f) this.connect(); }; addEventListener('online', again); this.offs.push(() => removeEventListener('online', again));
    return this.connect();
  }
  saveCopy() { clearTimeout(this.copyT); this.copyT = 0; if (this.stale || !this.game || this.gone || this.status !== 'ready') return; return disk.set('rooms', this.id, { id: this.id, uid: this.uid, at: Date.now(), game: this.game, mine: this.mine }).catch(() => {}); }
  async connect() {
    try {
      if (this.stale && navigator.onLine === false) { this.waited = true; this.emit(); await online(); }
      const f = await firebase(); if (this.f || this.shut) return; this.f = f; this.uid = f.uid; const { D } = f;
      const listen = (p, fn, err) => this.offs.push(D.onValue(this.path(p), s => fn(s.val()), err || (() => {})));
      const lost = () => { const had = !!this.game; this.gone = true; this.stale = false; this.game = null; disk.del('rooms', this.id).catch(() => {}); this.status = 'denied'; this.error = had ? 'You are no longer at this table.' : 'You are not at this table. Ask for the current invite link.'; this.emit(); };
      listen('rooms/' + this.id, v => {
        const was = this.stale ? null : this.pid; if (v && !v.members?.[this.uid]) return lost();
        this.stale = false; this.game = v; this.status = v ? 'ready' : 'missing'; if (!v) { this.gone = true; disk.del('rooms', this.id).catch(() => {}); } else if (!this.copyT) { this.copyT = setTimeout(() => this.saveCopy(), this.copied ? 15000 : 1500); this.copied = true; }
        if (this.pid !== was) this.pushPresence(); if (v) this.arrive(); this.emit();
      }, lost);
      const byKey = v => v || {};
      listen('live/' + this.id + '/p', v => { this.peers = byKey(v); this.emit(); });
      listen('live/' + this.id + '/c', v => { this.cursors = byKey(v); this.cursorSubs.forEach(f => f()); });
      listen('live/' + this.id + '/l', v => { this.lasers = byKey(v); this.laserSubs.forEach(f => f()); });
      listen('locks/' + this.id, v => { this.locks = v || {}; this.emit(); });
      listen('ratings/' + this.id + '/' + this.uid, v => { this.rated = v || {}; this.emit(); });
      listen('private/' + this.id + '/' + this.uid, v => { this.mine = v || {}; this.emit(); });
      this.offs.push(D.onValue(this.path('.info/serverTimeOffset'), s => { this.skew = s.val() || 0; }));
      this.offs.push(D.onValue(this.path('.info/connected'), s => {
        this.connected = !!s.val();
        if (this.connected) { for (const k of ['p', 'c', 'l']) D.onDisconnect(this.path(`live/${this.id}/${k}/${this.cid}`)).remove(); if (this.held) this.hold(this.held); this.pushPresence(); }
        this.emit();
      }));
      let was = null; const tick = setInterval(() => { const l = this.live; if (l !== was) { was = l; this.emit(); } }, 5000); this.offs.push(() => clearInterval(tick));
      // moving the mouse or typing while a session runs counts as activity, so long talks do not end it
      const awake = () => { if (!this.canPlay || this.now() - (this.lastAwake || 0) < 4 * 60000) return; this.lastAwake = this.now(); D.set(this.path(`rooms/${this.id}/session/lastAt`), NOW).catch(() => {}); };
      for (const ev of ['pointerdown', 'keydown']) { addEventListener(ev, awake); this.offs.push(() => removeEventListener(ev, awake)); }
    } catch (e) { if (this.stale) { this.waited = true; this.emit(); return; } this.status = 'denied'; this.error = explain(e); this.emit(); }
  }
  /** Notes when this player was last here, then keeps the table in their list. */
  arrive() {
    if (this.arrived) return this.arrived === 2 && this.remember(); this.arrived = 1; const { D } = this.f, mine = `users/${this.uid}/rooms/${this.id}`;
    D.get(this.path(mine)).then(async s => {
      const v = s.val(); this.since = v?.seen || v?.at || 0; this.arrived = 2; this.remember(); D.onDisconnect(this.path(mine + '/seen')).set(NOW);
      if (this.since) { const l = vals((await D.get(D.query(this.path('history/' + this.id), D.orderByChild('at'), D.startAt(this.since + 1), D.limitToLast(200)))).val()); this.fresh = l.filter(e => e.by !== this.uid).length; this.emit(); }
      if (this.isHost) setTimeout(() => !this.shut && this.tidyLog().catch(() => {}), 8000);
    }).catch(() => { this.arrived = 2; this.remember(); });
  }
  remember() {
    const t = nameOf(this.game), pic = (this.game.name && this.game.bigPicture) || null, role = this.pid ? 'player' : 'watcher', k = t + '|' + pic + role; if (this.kept === k) return; this.kept = k;
    this.f.D.update(this.path(`users/${this.uid}/rooms/${this.id}`), { title: t, pic, role, host: this.isHost, at: NOW }).catch(() => {});
  }
  /** The change and its line in the list are saved together, or not at all. */
  async write(patch, e) {
    if (!this.f || this.stale) return this.deny('You are offline. This is a saved copy, so nothing can be changed.');
    const p = {}, at = `rooms/${this.id}/`; for (const k in patch) p[at + k] = tidy(patch[k]);
    if (touchesPlay(patch)) p[at + 'session/lastAt'] = NOW;
    try { await this.f.D.update(this.path(''), { ...p, ...(e && !this.noLog && this.logPaths(e)) }); return true; } catch (x) {
      // An older rules file knows no list of changes. Playing on matters more than the list.
      if (e && !this.noLog && /permission/i.test(x.message)) try { await this.f.D.update(this.path(''), p); this.noLog = true; this.emit(); return true; } catch { /* refused for another reason */ }
      this.error = 'That change was not saved. ' + explain(x); this.emit(); return false;
    }
  }
  // ----- the list of changes -----
  logPaths(e) { const id = rid(12), { line, text } = pack(e, this.uid, NOW); return { [`history/${this.id}/${id}`]: line, ...(text && { [`details/${this.id}/${id}`]: text }) }; }
  addLog(e) { return this.f && this.pid && !this.gone ? this.f.D.update(this.path(''), this.logPaths(e)).catch(() => {}) : null; }
  watchLog(n, fn) { if (!this.f) { fn(null); return () => {}; } const { D } = this.f; return D.onValue(D.query(this.path('history/' + this.id), D.orderByChild('at'), D.limitToLast(n + 1)), s => { const v = s.val() || {}, l = Object.keys(v).map(k => unpack(k, v[k])).sort((a, b) => b.at - a.at); fn(l.slice(0, n), l.length > n); }, () => fn(null)); }
  async log() { const v = (await this.f.D.get(this.path('history/' + this.id))).val() || {}; return Object.keys(v).map(k => unpack(k, v[k])).sort((a, b) => b.at - a.at); }
  async details(e) { const v = (await this.f.D.get(this.path(`details/${this.id}/${e.id}`))).val(); try { return v ? JSON.parse(v.p) : null; } catch { return null; } }
  /** Only the host's page clears old lines. The rules allow nobody else to. */
  async tidyLog() {
    const { drop, slim } = overflow(await this.log()), p = {};
    for (const e of drop) { if (e.items.some(i => i.t === 'entry' && (i.a === 'del' || i.a === 'unmedia' || i.f?.includes('media')))) { const d = await this.details(e); for (const m of d ? lostMedia(this.game, d) : []) p[`media/${this.id}/${m}`] = null; } p[`history/${this.id}/${e.id}`] = null; p[`details/${this.id}/${e.id}`] = null; }
    for (const e of slim) p[`details/${this.id}/${e.id}`] = null;
    if (Object.keys(p).length) await this.f.D.update(this.path(''), p);
  }
  // ----- seats -----
  async sit(player) { const { D } = this.f, m = this.game.members[this.uid]; if (m.role !== 'player') await D.set(this.path(`rooms/${this.id}/members/${this.uid}`), { ...m, role: 'player' }); await D.set(this.path(`rooms/${this.id}/players/${this.uid}`), tidy(player)); this.addLog({ items: [{ t: 'player', a: 'sit', id: this.uid, n: player.name }] }); }
  /** Gives the table away. The old host stays and may still run sessions. */
  giveHost(uid) { return this.put({ hostUid: uid, ['managers/' + uid]: null, ['managers/' + this.uid]: true }); }
  /** Sends watchers away without blocking them. */
  async clearWatchers(ids) { await this.write(Object.fromEntries(ids.map(u => ['members/' + u, null]))); await this.renewInvite(); }
  /** Removes a player for good: out of the table, on the blocked list, and the invitation is replaced. */
  async kick(uid) {
    await this.put({ ['members/' + uid]: null, ['managers/' + uid]: null, ['banned/' + uid]: NOW, ...(this.game.players?.[uid] ? { [`players/${uid}/left`]: true } : {}) });
    await this.renewInvite();
  }
  unban(uid) { return this.f.D.remove(this.path(`rooms/${this.id}/banned/${uid}`)); }
  setManager(uid, on) { return this.put({ ['managers/' + uid]: on || null }); }
  async renewInvite() { const { D } = this.f, old = this.game.invite, code = roomCode(); await D.set(this.path(`rooms/${this.id}/invite`), code); await D.set(this.path('invites/' + code), { room: this.id }); if (old) await D.remove(this.path('invites/' + old)); return code; }
  // ----- session -----
  /** `rounds` is how many the table wants to play, the running one included. 0 plays without counting. */
  until(rounds) { return rounds ? (this.game.turn?.round || 1) + rounds - 1 : null; }
  startSession(rounds = 0) { return this.put({ session: { open: true, by: this.uid, openedAt: NOW, lastAt: NOW, until: this.until(rounds) } }); }
  setRounds(rounds, more) { return this.put({ 'session/until': this.until(rounds), ...more }); }
  /** Hearts and stars: what this player gave is theirs to read alone, the card only learns the sum. */
  async rate(card, s, h, r) { const { D } = this.f; try { await D.update(this.path(''), { [`ratings/${this.id}/${this.uid}/${card}`]: tidy({ s, h: h || null, r }), [`rooms/${this.id}/likes/${card}`]: { h: D.increment(h ? 1 : 0), s: D.increment(s) } }); return true; } catch (e) { this.error = 'That change was not saved. ' + explain(e); this.emit(); return false; } }
  endSession() { this.flushLog(); return this.put({ session: { ...this.game.session, open: false, closedAt: NOW } }); }
  // ----- one person per worldbuilding page -----
  lockOf(id) { const l = this.locks[id]; return l && l.at > this.now() - 45000 && !(l.uid === this.uid && l.dev === DEVICE) ? l : null; }
  async hold(id) {
    if (!this.f || this.stale) return false;
    const { D } = this.f, r = this.path(`locks/${this.id}/${id}`), put = () => D.set(r, { uid: this.uid, dev: DEVICE, at: NOW });
    if (this.lockOf(id)) return false; try { await put(); } catch { return false; }
    this.held = id; D.onDisconnect(r).remove(); clearInterval(this.beat); this.beat = setInterval(() => put().catch(() => {}), 15000); return true;
  }
  release() { if (!this.held) return; const r = this.path(`locks/${this.id}/${this.held}`); clearInterval(this.beat); this.held = null; this.f.D.onDisconnect(r).cancel(); this.f.D.remove(r).catch(() => {}); }
  setAct(act) { if (act?.k === 'edit' && this.game.codex?.[act.id]) { if (this.held !== act.id) { this.release(); this.hold(act.id); } } else this.release(); super.setAct(act); }
  // ----- presence -----
  pushPresence() {
    if (!this.f || !this.pid) return;
    this.f.D.set(this.path(`live/${this.id}/p/${this.cid}`), tidy({ pid: this.pid, at: Date.now(), act: this.act, sel: this.sel })).catch(() => {});
  }
  moveCursor(c) {
    if (!this.f || !this.pid || Object.keys(this.peers).length < 2) return;
    this.nextC = c; if (this.ct) return;
    this.ct = setTimeout(() => { this.ct = 0; this.f.D.set(this.path(`live/${this.id}/c/${this.cid}`), this.nextC).catch(() => {}); }, 110);
  }
  /**
   * The laser, never stored. Every parcel has the points since the last one, and the ones before that once more, in case a parcel gets lost.
   * m: kind, k: number of the stroke, s: number of the parcel, p: points, c: how many of them are repeated, n: when, d: how long it took (e: with the repeated ones), x: the stroke is over.
   */
  laser(p) {
    if (!this.f || !this.pid || this.stale || Object.keys(this.peers).length < 2) return; const r = this.path(`live/${this.id}/l/${this.cid}`);
    const send = over => {
      const q = this.lq, now = performance.now(), old = this.lold; this.lq = null; if (!q && !(over && old)) return; const pts = q ? q.p : []; while (pts.length > 48) { const z = pts.filter((_, i) => i === pts.length - 1 || i % 2 === 0); pts.length = 0; pts.push(...z); }
      const t = q ? q.t : now; this.lastL = pts.at(-1) || this.lastL; this.lastAt = now; this.lold = pts.length ? { p: pts, t } : old; this.ls = (this.ls || 0) + 1;
      this.f.D.set(r, { m: q ? q.m : this.lm, k: this.lk || 0, s: this.ls, n: Date.now(), d: Math.round(now - t), e: Math.round(now - (old ? old.t : t)), c: old ? old.p.length : 0, p: [...(old ? old.p : []), ...pts].map(a => a.join(',')).join(','), ...(over && { x: 1 }) }).catch(() => {});
    };
    if (!p) { clearTimeout(this.lt); this.lt = 0; send(1); this.lastL = this.lold = null; this.lk = (this.lk || 0) + 1; clearTimeout(this.lgone); this.lgone = setTimeout(() => this.f?.D.remove(r).catch(() => {}), 1500); return; }
    clearTimeout(this.lgone); this.lm = p.m;
    const a = [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10], b = this.lq?.p.at(-1) || this.lastL; if (b && Math.hypot(a[0] - b[0], a[1] - b[1]) < (p.gap || 1)) return;
    const now = performance.now(); this.lq ||= { m: p.m, p: [], t: now - (this.lastAt || 0) < 50 && this.lold ? this.lastAt : now }; // while it keeps moving, no time is lost between two parcels
    this.lq.p.push(a); if (this.lt) return;
    this.lt = setTimeout(() => { this.lt = 0; send(); }, 80);
  }
  setPrivateNote(id, n) { return this.f.D.set(this.path(`private/${this.id}/${this.uid}/${id}`), tidy(n)); }
  // Ballots live outside the room. The rules keep each one readable by its owner only until the reveal.
  castVote(push, v) { return this.f.D.set(this.path(`ballots/${this.id}/${push}/${this.uid}`), Object.keys(v).length ? { v } : { rock: true }); }
  async readVotes(push) { return (await this.f.D.get(this.path(`ballots/${this.id}/${push}`))).val() || {}; }
  putMedia(id, data) { return this.f.D.set(this.path(`media/${this.id}/${id}`), data); }
  async getMedia(id) { return (await this.f.D.get(this.path(`media/${this.id}/${id}`))).val(); }
  delMedia(id) { return this.f.D.remove(this.path(`media/${this.id}/${id}`)); }
  /** Everything goes in one step. The rules check it against the state before, where this player is still the host. */
  async destroy() {
    const { D } = this.f, seen = this.path(`users/${this.uid}/rooms/${this.id}/seen`), p = { ['rooms/' + this.id]: null, [`users/${this.uid}/rooms/${this.id}`]: null };
    for (const k of ['media', 'ballots', 'history', 'details', 'locks', 'live', 'ratings']) p[`${k}/${this.id}`] = null; if (this.game.invite) p['invites/' + this.game.invite] = null;
    clearTimeout(this.typingT); this.typing = null; this.gone = true; D.onDisconnect(seen).cancel().catch(() => {});
    try { await D.update(this.path(''), p); } catch (e) { this.gone = false; this.error = explain(e); this.emit(); return false; } await disk.del('rooms', this.id).catch(() => {}); return true;
  }
  close() { this.shut = true; this.keep?.(); if (this.f) { this.release(); if (this.arrived === 2) { const seen = this.path(`users/${this.uid}/rooms/${this.id}/seen`); this.f.D.onDisconnect(seen).cancel().catch(() => {}); if (!this.gone) this.f.D.set(seen, NOW).catch(() => {}); } for (const k of ['p', 'c', 'l']) this.f.D.remove(this.path(`live/${this.id}/${k}/${this.cid}`)).catch(() => {}); } this.offs.forEach(f => f()); clearInterval(this.beat); }
}
export function explain(e) {
  const m = String(e?.code || e?.message || e);
  if (/invite-gone/.test(m)) return 'This invitation is no longer valid. Ask for the current link.';
  if (/kept-out/.test(m)) return 'The host has closed this table to you.';
  if (/bad-code/.test(m)) return 'That is not a complete recovery code. Check it letter by letter.';
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/i.test(m)) return 'No player belongs to this recovery code. It may have been replaced by a newer one.';
  if (/too-many-requests/.test(m)) return 'Too many tries. Wait a few minutes.';
  if (/admin-restricted|operation-not-allowed|configuration-not-found/.test(m)) return 'Email/Password sign-in is off. Turn it on in Firebase under Authentication, Sign-in method.';
  if (/api-key/.test(m)) return 'The Firebase key was not accepted. Check firebase-config.js.';
  if (/permission/i.test(m)) return 'Firebase refused the request. In a new project, paste database.rules.json into the Rules tab of the Realtime Database first.';
  if (/network/i.test(m)) return 'Firebase could not be reached. Check your connection.';
  return m;
}
export const shrink = (file, max = 1280, q = 0.8) => new Promise((res, rej) => {
  const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q)); };
  im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('This file is not an image the browser can open.')); };
  im.src = u;
});
export { rid };
