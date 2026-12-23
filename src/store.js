// State container with two back ends: this browser (solo) or Firebase Realtime Database (shared table).
import { rid, vals, roomCode, sessionLive, touchesPlay } from './model.js';
import { signIn, useCode, renewCode } from './identity.js';

// ---------- small helpers ----------
export const ls = {
  get(k, f = null) { try { const v = localStorage.getItem('mscope:' + k); return v == null ? f : JSON.parse(v); } catch { return f; } },
  set(k, v) { try { v == null ? localStorage.removeItem('mscope:' + k) : localStorage.setItem('mscope:' + k, JSON.stringify(v)); } catch { /* storage blocked: keep going */ } },
};
export function getPath(o, path) { return path.split('/').reduce((x, k) => (x == null ? x : x[k]), o); }
const isEmpty = v => v == null || (typeof v === 'object' && Object.keys(v).length === 0);
/** Same shape Firebase would store: no undefined, no empty branches. */
export function tidy(v) {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'object') return v;
  const o = {}; for (const k in v) { const x = tidy(v[k]); if (x !== null) o[k] = x; }
  return isEmpty(o) ? null : o;
}
export function applyPatch(root, patch) {
  let out = { ...root };
  for (const path in patch) {
    const keys = path.split('/'), v = tidy(patch[path]), trail = [];
    let node = out;
    for (let i = 0; i < keys.length - 1; i++) { trail.push(node); node[keys[i]] = { ...(node[keys[i]] || {}) }; node = node[keys[i]]; }
    const last = keys[keys.length - 1];
    if (v === null) { delete node[last]; for (let i = trail.length - 1; i >= 0; i--) if (isEmpty(trail[i][keys[i]])) delete trail[i][keys[i]]; } else node[last] = v;
  }
  return out;
}

// ---------- IndexedDB (falls back to memory when blocked) ----------
let dbp; const mem = { games: new Map(), media: new Map() };
const idb = () => (dbp ||= new Promise(res => {
  try {
    const r = indexedDB.open('microscope-table', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('games'); r.result.createObjectStore('media'); };
    r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
  } catch { res(null); }
}));
async function kv(store, mode, fn) {
  const db = await idb(); if (!db) return null;
  return new Promise((res, rej) => { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q?.result ?? null); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
}
export const disk = {
  async ok() { return !!(await idb()); },
  async get(s, k) { return (await idb()) ? kv(s, 'readonly', o => o.get(k)) : mem[s].get(k) ?? null; },
  async set(s, k, v) { return (await idb()) ? kv(s, 'readwrite', o => o.put(v, k)) : void mem[s].set(k, v); },
  async del(s, k) { return (await idb()) ? kv(s, 'readwrite', o => o.delete(k)) : void mem[s].delete(k); },
  async all(s) { return (await idb()) ? (await kv(s, 'readonly', o => o.getAll())) || [] : [...mem[s].values()]; },
};
export const localGames = async () => (await disk.all('games')).sort((a, b) => b.updatedAt - a.updatedAt);

// ---------- base store ----------
class Base {
  constructor(id) { this.id = id; this.game = null; this.status = 'loading'; this.peers = {}; this.cursors = {}; this.mine = {}; this.subs = new Set(); this.cursorSubs = new Set(); this.undos = []; this.redos = []; this.act = null; }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); }
  emit() { this.subs.forEach(f => f()); }
  get cid() { return this.uid; }
  /** May this device change cards right now? */
  get canPlay() { return !!this.pid; }
  allowed() { return true; }
  /** Host or trusted player: may change settings and sessions. In a solo history that is always you. */
  get runs() { return !!this.pid; }
  get isHost() { return true; }
  get live() { return true; }
  lockOf() { return null; }
  get pid() { return this.game?.members?.[this.uid]?.pid || null; }
  get me() { return this.pid ? { ...this.game.players?.[this.pid], id: this.pid } : null; }
  inverse(patch) { const inv = {}; for (const p in patch) inv[p] = getPath(this.game, p) ?? null; return inv; }
  commit(patch, { undo = true } = {}) {
    if (!this.allowed(patch)) return Promise.resolve(false);
    if (undo) { this.undos.push([this.inverse(patch), patch]); if (this.undos.length > 60) this.undos.shift(); this.redos = []; }
    return this.write(patch);
  }
  undo() { const u = this.undos.at(-1); if (!u || !this.allowed(u[0])) return !!u; this.undos.pop(); this.redos.push([this.inverse(u[0]), u[0]]); this.write(u[0]); return true; }
  redo() { const u = this.redos.at(-1); if (!u || !this.allowed(u[0])) return !!u; this.redos.pop(); this.undos.push([this.inverse(u[0]), u[0]]); this.write(u[0]); return true; }
  setAct(act) { if (JSON.stringify(act) === JSON.stringify(this.act)) return; this.act = act; this.pushPresence(); this.emit(); }
  pushPresence() {} moveCursor() {} close() {}
}

// ---------- solo / this browser ----------
export class LocalStore extends Base {
  constructor(id) { super(id); this.kind = 'local'; this.uid = 'local'; this.connected = true; }
  async open(initial) {
    this.game = initial || (await disk.get('games', this.id))?.game || null;
    this.status = this.game ? 'ready' : 'missing';
    if (initial) await this.save(true);
    this.flush = () => this.save(true);
    addEventListener('pagehide', this.flush); document.addEventListener('visibilitychange', this.flush);
    this.emit();
  }
  write(patch) { this.game = applyPatch(this.game, patch); this.emit(); clearTimeout(this.t); this.dirty = true; this.t = setTimeout(() => this.save(), 250); return Promise.resolve(); }
  async save(force) {
    if (!this.dirty && !force) return; if (!this.game) return; this.dirty = false;
    try { await disk.set('games', this.id, { id: this.id, updatedAt: Date.now(), game: this.game }); } catch (e) { this.error = 'This browser could not save the history. Export it before you close the page.'; this.emit(); }
  }
  setPrivateNote(id, n) { return this.write({ ['notes/' + id]: n }); }
  putMedia(id, data) { return disk.set('media', this.id + '/' + id, data); }
  getMedia(id) { return disk.get('media', this.id + '/' + id); }
  delMedia(id) { return disk.del('media', this.id + '/' + id); }
  close() { this.save(true); removeEventListener('pagehide', this.flush); document.removeEventListener('visibilitychange', this.flush); }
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
    const domain = `${c.projectId}.firebaseapp.com`, user = await signIn(A, auth, domain), db = D.getDatabase(app);
    return { D, db, uid: user.uid, useCode: t => useCode(A, auth, domain, t), renewCode: () => renewCode(A, auth, domain) };
  })().catch(e => { fb = null; throw e; }));
}
const NOW = { '.sv': 'timestamp' };
export const DEVICE = (() => { let d = ls.get('device'); if (!d) ls.set('device', (d = rid(6))); return d + rid(3); })(); // a second tab counts as a second device

// ----- the player's own list of tables; it follows the recovery code -----
export async function watchRooms(fn) {
  const { D, db, uid } = await firebase();
  return D.onValue(D.ref(db, 'users/' + uid + '/rooms'), s => { const l = vals(s.val()).sort((a, b) => b.at - a.at); ls.set('rooms', l); fn(l); });
}
export async function forgetRoom(id) { const { D, db, uid } = await firebase(); await D.remove(D.ref(db, `users/${uid}/rooms/${id}`)); }

/** Makes a table with a running session, then its invitation. */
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
  constructor(id) { super(id); this.kind = 'cloud'; this.connected = false; this.offs = []; this.skew = 0; this.locks = {}; }
  path(p) { return this.f.D.ref(this.f.db, p); }
  now() { return Date.now() + this.skew; }
  get cid() { return this.uid + '_' + DEVICE; }
  get pid() { const g = this.game; return g?.members?.[this.uid]?.role === 'player' && g.players?.[this.uid] && !g.players[this.uid].left ? this.uid : null; }
  get isHost() { return this.game?.hostUid === this.uid; }
  get runs() { return !!this.pid && (this.isHost || !!this.game?.managers?.[this.uid]); }
  get live() { return !!this.game && sessionLive(this.game, this.now()); }
  get canPlay() { return !!this.pid && this.live; }
  allowed(patch) {
    if (!this.pid) return this.deny('Take a seat first.');
    if (touchesPlay(patch) && !this.live) return this.deny('No session is running, so the cards are read-only.');
    return true;
  }
  deny(m) { this.error = m; this.emit(); return false; }
  async open() {
    try {
      this.f = await firebase(); this.uid = this.f.uid; const { D } = this.f;
      const listen = (p, fn, err) => this.offs.push(D.onValue(this.path(p), s => fn(s.val()), err || (() => {})));
      const lost = () => { const had = !!this.game; this.game = null; this.status = 'denied'; this.error = had ? 'You are no longer at this table.' : 'You are not at this table. Ask for the current invite link.'; this.emit(); };
      listen('rooms/' + this.id, v => {
        const was = this.pid; if (v && !v.members?.[this.uid]) return lost();
        this.game = v; this.status = v ? 'ready' : 'missing'; if (this.pid !== was) this.pushPresence(); if (v) this.remember(); this.emit();
      }, lost);
      const byKey = v => v || {};
      listen('live/' + this.id + '/p', v => { this.peers = byKey(v); this.emit(); });
      listen('live/' + this.id + '/c', v => { this.cursors = byKey(v); this.cursorSubs.forEach(f => f()); });
      listen('locks/' + this.id, v => { this.locks = v || {}; this.emit(); });
      listen('private/' + this.id + '/' + this.uid, v => { this.mine = v || {}; this.emit(); });
      this.offs.push(D.onValue(this.path('.info/serverTimeOffset'), s => { this.skew = s.val() || 0; }));
      this.offs.push(D.onValue(this.path('.info/connected'), s => {
        this.connected = !!s.val();
        if (this.connected) { for (const k of ['p', 'c']) D.onDisconnect(this.path(`live/${this.id}/${k}/${this.cid}`)).remove(); if (this.held) this.hold(this.held); this.pushPresence(); }
        this.emit();
      }));
      let was = null; const tick = setInterval(() => { const l = this.live; if (l !== was) { was = l; this.emit(); } }, 5000); this.offs.push(() => clearInterval(tick));
      // moving the mouse or typing while a session runs counts as activity, so long talks do not end it
      const awake = () => { if (!this.canPlay || this.now() - (this.lastAwake || 0) < 4 * 60000) return; this.lastAwake = this.now(); D.set(this.path(`rooms/${this.id}/session/lastAt`), NOW).catch(() => {}); };
      for (const ev of ['pointerdown', 'keydown']) { addEventListener(ev, awake); this.offs.push(() => removeEventListener(ev, awake)); }
    } catch (e) { this.status = 'denied'; this.error = explain(e); this.emit(); }
  }
  remember() {
    const t = this.game.bigPicture || '', role = this.pid ? 'player' : 'watcher', k = t + role; if (this.kept === k) return; this.kept = k;
    this.f.D.update(this.path(`users/${this.uid}/rooms/${this.id}`), { title: t, role, host: this.isHost, at: NOW }).catch(() => {});
  }
  async write(patch) {
    const p = {}; for (const k in patch) p[k] = tidy(patch[k]);
    if (touchesPlay(patch)) p['session/lastAt'] = NOW;
    try { await this.f.D.update(this.path('rooms/' + this.id), p); return true; } catch (e) { this.error = 'That change was not saved. ' + explain(e); this.emit(); return false; }
  }
  // ----- seats -----
  async sit(player) { const { D } = this.f, m = this.game.members[this.uid]; if (m.role !== 'player') await D.set(this.path(`rooms/${this.id}/members/${this.uid}`), { ...m, role: 'player' }); await D.set(this.path(`rooms/${this.id}/players/${this.uid}`), tidy(player)); }
  /** Removes a player for good: out of the table, on the blocked list, and the invitation is replaced. */
  async kick(uid) {
    await this.f.D.update(this.path('rooms/' + this.id), { ['members/' + uid]: null, ['managers/' + uid]: null, ['banned/' + uid]: NOW, ...(this.game.players?.[uid] ? { [`players/${uid}/left`]: true } : {}) });
    await this.renewInvite();
  }
  unban(uid) { return this.f.D.remove(this.path(`rooms/${this.id}/banned/${uid}`)); }
  setManager(uid, on) { return this.write({ ['managers/' + uid]: on || null }); }
  async renewInvite() { const { D } = this.f, old = this.game.invite, code = roomCode(); await D.set(this.path(`rooms/${this.id}/invite`), code); await D.set(this.path('invites/' + code), { room: this.id }); if (old) await D.remove(this.path('invites/' + old)); return code; }
  // ----- session -----
  startSession() { return this.write({ session: { open: true, by: this.uid, openedAt: NOW, lastAt: NOW } }); }
  endSession() { return this.write({ session: { ...this.game.session, open: false, closedAt: NOW } }); }
  // ----- one person per worldbuilding page -----
  lockOf(id) { const l = this.locks[id]; return l && l.at > this.now() - 45000 && !(l.uid === this.uid && l.dev === DEVICE) ? l : null; }
  async hold(id) {
    const { D } = this.f, r = this.path(`locks/${this.id}/${id}`), put = () => D.set(r, { uid: this.uid, dev: DEVICE, at: NOW });
    if (this.lockOf(id)) return false; try { await put(); } catch { return false; }
    this.held = id; D.onDisconnect(r).remove(); clearInterval(this.beat); this.beat = setInterval(() => put().catch(() => {}), 15000); return true;
  }
  release() { if (!this.held) return; const r = this.path(`locks/${this.id}/${this.held}`); clearInterval(this.beat); this.held = null; this.f.D.onDisconnect(r).cancel(); this.f.D.remove(r).catch(() => {}); }
  setAct(act) { if (act?.k === 'edit' && this.game.codex?.[act.id]) { if (this.held !== act.id) { this.release(); this.hold(act.id); } } else this.release(); super.setAct(act); }
  // ----- presence -----
  pushPresence() {
    if (!this.f || !this.pid) return;
    this.f.D.set(this.path(`live/${this.id}/p/${this.cid}`), tidy({ pid: this.pid, at: Date.now(), act: this.act })).catch(() => {});
  }
  moveCursor(c) {
    if (!this.f || !this.pid || Object.keys(this.peers).length < 2) return;
    this.nextC = c; if (this.ct) return;
    this.ct = setTimeout(() => { this.ct = 0; this.f.D.set(this.path(`live/${this.id}/c/${this.cid}`), this.nextC).catch(() => {}); }, 110);
  }
  setPrivateNote(id, n) { return this.f.D.set(this.path(`private/${this.id}/${this.uid}/${id}`), tidy(n)); }
  // Ballots live outside the room. The rules keep each one readable by its owner only until the reveal.
  castVote(push, v) { return this.f.D.set(this.path(`ballots/${this.id}/${push}/${this.uid}`), Object.keys(v).length ? { v } : { rock: true }); }
  async readVotes(push) { return (await this.f.D.get(this.path(`ballots/${this.id}/${push}`))).val() || {}; }
  putMedia(id, data) { return this.f.D.set(this.path(`media/${this.id}/${id}`), data); }
  async getMedia(id) { return (await this.f.D.get(this.path(`media/${this.id}/${id}`))).val(); }
  delMedia(id) { return this.f.D.remove(this.path(`media/${this.id}/${id}`)); }
  async destroy() { const { D } = this.f; for (const k of ['media', 'ballots', 'history', 'locks', 'live']) await D.remove(this.path(`${k}/${this.id}`)).catch(() => {}); if (this.game.invite) await D.remove(this.path('invites/' + this.game.invite)).catch(() => {}); await D.remove(this.path('rooms/' + this.id)); await forgetRoom(this.id).catch(() => {}); }
  close() { if (this.f) { this.release(); for (const k of ['p', 'c']) this.f.D.remove(this.path(`live/${this.id}/${k}/${this.cid}`)).catch(() => {}); } this.offs.forEach(f => f()); clearInterval(this.beat); }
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
