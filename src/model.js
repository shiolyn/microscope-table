// Pure game logic: no DOM, no network. Everything here works on a plain state tree.
import { loc } from './i18n.js';
/** Marks words that are stored in the game. They stay as they are, whatever language a player reads. */
export const raw = x => x;
const AB = 'abcdefghijkmnpqrstuvwxyz23456789';
export function rid(n = 10, ab = AB) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, x => ab[x % ab.length]).join('');
}
export const roomCode = () => rid(12, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789').replace(/(.{4})(?=.)/g, '$1-');
export const cleanCode = s => {
  const m = String(s || '').toUpperCase().match(/[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}/);
  if (m) return m[0];
  const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return t.length === 12 ? t.replace(/(.{4})(?=.)/g, '$1-') : '';
};
export const d = n => {
  const lim = Math.floor(256 / n) * n; let x;
  do { x = crypto.getRandomValues(new Uint8Array(1))[0]; } while (x >= lim);
  return (x % n) + 1;
};
export const vals = o => (o ? Object.keys(o).map(id => ({ ...o[id], id })) : []);
export const sorted = (o, k = 'ord') => vals(o).sort((a, b) => (a[k] || 0) - (b[k] || 0) || (a.id < b.id ? -1 : 1));
export const has = o => !!o && Object.keys(o).length > 0;

// ---------- session ----------
/** Everything that is part of play. At a shared table it can only change while a session is running (the security rules agree). */
export const LOCKED = new Set(['bigPicture', 'phase', 'setupStep', 'setup', 'firstPass', 'poll', 'rest', 'palette', 'focuses', 'legacies', 'legacyDrop', 'turn', 'activeScene', 'push', 'notes', 'periods', 'events', 'scenes']);
export const touchesPlay = patch => Object.keys(patch).some(k => LOCKED.has(k.split('/')[0]));
export const idleMs = g => (g.settings?.idleMin || 60) * 60000;
export const sessionLive = (g, now = Date.now()) => isSolo(g) || !!(g.session?.open && g.session.lastAt > now - idleMs(g));

// ---------- history ----------
export const periodsOf = g => sorted(g.periods);
export const eventsOf = (g, pid) => sorted(g.events).filter(e => e.period === pid);
export const scenesOf = (g, eid) => sorted(g.scenes).filter(s => s.event === eid);
export const typeOf = (g, id) => (g.periods?.[id] ? 'period' : g.events?.[id] ? 'event' : g.scenes?.[id] ? 'scene' : g.codex?.[id] ? 'entry' : null);
export const cardOf = (g, id) => {
  const t = typeOf(g, id); if (!t) return null;
  const src = { period: g.periods, event: g.events, scene: g.scenes, entry: g.codex }[t];
  return { ...src[id], id, type: t };
};
export const cardName = c => (c ? c.type === 'scene' ? c.question : c.type === 'entry' ? c.name : c.title : '') || 'Untitled';
export const coll = { period: 'periods', event: 'events', scene: 'scenes', entry: 'codex' };
/** ord value that lands right after `afterId` (null = first). */
export function ordAfter(list, afterId) {
  if (!list.length) return 100;
  const i = afterId ? list.findIndex(x => x.id === afterId) : -1;
  if (i < 0) return list[0].ord - 10;
  if (i === list.length - 1) return list[i].ord + 10;
  return (list[i].ord + list[i + 1].ord) / 2;
}
export const isLiveScene = s => s && ['cast', 'thoughts', 'playing'].includes(s.status);
export const activeScene = g => (g.activeScene && g.scenes?.[g.activeScene] && isLiveScene(g.scenes[g.activeScene]) ? { ...g.scenes[g.activeScene], id: g.activeScene, type: 'scene' } : null);

// ---------- text matching ----------
export const fold = s => String(s || '').replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
/** needle starts a word in hay; suffixes are allowed so "Icarus'un" still finds "Icarus". */
export function mentions(hay, needle) {
  const n = fold(needle).trim(); if (n.length < 3) return false;
  const h = fold(hay); let i = -1;
  while ((i = h.indexOf(n, i + 1)) >= 0) if (i === 0 || !/[\p{L}\p{N}]/u.test(h[i - 1])) return true;
  return false;
}
export const cardText = c => [c.title, c.desc, c.question, c.answer, c.setting, c.text, c.link, c.why, ...vals(c.facts).map(f => f.t), ...vals(c.chars).map(x => x.name)].filter(Boolean).join(' \n ');
export const bannedHits = (g, text) => vals(g.palette).filter(p => p.side === 'no' && mentions(text, p.text)).map(p => p.text);
// Codex names are matched as whole words, whatever the case. Lengths stay equal so positions can be reused.
const lf0 = s => String(s || '').normalize('NFC').replace(/[İIı]/g, 'i').toLowerCase(), lfs = new Map();
const lf = s => { let r = lfs.get(s); if (r === undefined) { r = lf0(s); if (lfs.size > 6000) lfs.clear(); lfs.set(s, r); } return r; }; // the same texts are searched again and again
const esc = s => lf(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
const WB = '(?<![\\p{L}\\p{N}])', WE = '(?![\\p{L}\\p{N}])', rx = new Map();
const wordRx = n => { let r = rx.get(n); if (!r) { r = new RegExp(WB + esc(n) + WE, 'u'); if (rx.size > 4000) rx.clear(); rx.set(n, r); } return r; };
export const names = e => [e.name, ...String(e.aka || '').split(',')].map(s => String(s || '').trim()).filter(s => s.length > 1);
export const namesIn = (text, e) => { const t = lf(text); return names(e).some(n => t.includes(lf(n).split(/\s/, 1)[0]) && wordRx(n).test(t)); }; // the quick look first: most names are not there at all
const linkers = new WeakMap();
/** Splits text into plain strings and { id, t } pieces wherever a codex name or alias appears. Longest name wins. */
export function linkify(text, codex, self) {
  const src = String(text || '').normalize('NFC'); if (!codex) return [src];
  let L = linkers.get(codex);
  if (!L) {
    const by = new Map(); vals(codex).forEach(e => names(e).forEach(n => { const k = lf(n).replace(/\s+/g, ' '); if (!by.has(k)) by.set(k, e.id); }));
    const all = [...by.keys()].sort((a, b) => b.length - a.length);
    L = { by, re: all.length ? new RegExp(WB + '(?:' + all.map(esc).join('|') + ')' + WE, 'gu') : null }; linkers.set(codex, L);
  }
  if (!L.re) return [src];
  const out = [], f = lf(src); let i = 0, m; L.re.lastIndex = 0;
  while ((m = L.re.exec(f))) { const id = L.by.get(m[0].replace(/\s+/g, ' ')); if (!id || id === self) continue; if (m.index > i) out.push(src.slice(i, m.index)); out.push({ id, t: src.slice(m.index, m.index + m[0].length), at: m.index }); i = m.index + m[0].length; }
  if (i < src.length) out.push(src.slice(i)); return out;
}
export function entryOnCard(e, c) {
  if (c.links?.[e.id]) return true;
  if (vals(c.chars).some(x => x.codex === e.id)) return true;
  return namesIn(cardText(c), e);
}
/** The history is written in Turkish if it uses letters only Turkish has. Decides how capitals are made. */
const langs = new WeakMap();
export function contentLang(g) { let l = langs.get(g); if (!l) { l = /[ğĞşŞıİ]/.test([g.bigPicture, ...vals(g.periods).map(p => p.title), ...vals(g.events).map(e => e.title), ...vals(g.players).map(p => p.name)].join(' ')) ? 'tr' : 'en'; langs.set(g, l); } return l; }
export const allCards = g => periodsOf(g).flatMap(p => [{ ...p, type: 'period' }, ...eventsOf(g, p.id).flatMap(e => [{ ...e, type: 'event' }, ...scenesOf(g, e.id).map(s => ({ ...s, type: 'scene' }))])]);
/** Legacies in the spotlight. One that was let go stays in the game, so its cards still know it. */
export const legs = g => sorted(g.legacies, 'at').filter(l => !l.gone);
/** Does this card belong to that Legacy? Either somebody said so, or the card names it. */
export const legacyOnCard = (g, l, c) => { if (c.legacy === l.id) return true; const page = vals(g.codex).find(e => fold(e.name) === fold(l.text)); return page ? entryOnCard(page, c) : namesIn(cardText(c), { name: l.text }); };
const legSeen = new WeakMap();
export const legacyCards = (g, l) => { let m = legSeen.get(g); if (!m) legSeen.set(g, (m = {})); return (m[l.id] ||= allCards(g).filter(c => legacyOnCard(g, l, c))); };
export const entriesOn = (g, c) => vals(g.codex).filter(e => entryOnCard(e, c));
const seen = new WeakMap(); // game -> its cards and, for every page asked for so far, the cards that mention it
export const appearances = (g, e) => { let m = seen.get(g); if (!m) seen.set(g, (m = { cards: allCards(g), of: new WeakMap(), by: {} })); const k = g.codex?.[e.id], hit = k && m.of.get(k); if (hit) return hit; const l = m.cards.filter(c => entryOnCard(e, c)); if (k && k.name === e.name && k.aka === e.aka) m.of.set(k, l); return l; };

// ---------- seats and turns ----------
export const seats = g => sorted(g.players).filter(p => !p.left);
export const isSolo = g => g.mode === 'solo';
const at = (list, pid, off) => { const i = list.findIndex(p => p.id === pid); const n = list.length; return list[(((i < 0 ? 0 : i) + off) % n + n) % n]; };
export const leftOf = (g, pid) => at(seats(g), pid, 1);
export const rightOf = (g, pid) => at(seats(g), pid, -1);
/** Turns inside one Focus. nest = may add two things when one sits inside the other. */
export function sequence(g) {
  const s = seats(g), L = g.turn?.lens;
  if (!s.length) return [];
  if (s.length === 1) {
    const n = Math.max(1, g.settings?.soloTurns || 3);
    return Array.from({ length: n }, (_, i) => ({ pid: s[0].id, nest: i === 0 || i === n - 1 }));
  }
  const i = Math.max(0, s.findIndex(p => p.id === L));
  const ring = [...s.slice(i), ...s.slice(0, i)];
  if (s.length === 2) {
    const [a, b] = ring;
    return g.settings?.extendTwo === false
      ? [{ pid: a.id, nest: true }, { pid: b.id }, { pid: a.id, nest: true }]
      : [{ pid: a.id, nest: true }, { pid: b.id }, { pid: a.id }, { pid: b.id }, { pid: a.id, nest: true }];
  }
  return [{ pid: ring[0].id, nest: true }, ...ring.slice(1).map(p => ({ pid: p.id })), { pid: ring[0].id, nest: true }];
}
export function actorId(g) {
  if (g.phase !== 'play') return null;
  const t = g.turn || {};
  const lens = seats(g).some(p => p.id === t.lens) ? t.lens : leftOf(g, t.lens)?.id;
  if (t.step === 'focus') return lens;
  if (t.step === 'make') return sequence(g)[t.i || 0]?.pid;
  return rightOf(g, lens)?.id;
}
/** Characters and thoughts go the other way round: right of the scene maker first, the maker last. */
export function sceneOrder(g, maker) {
  const s = seats(g), i = Math.max(0, s.findIndex(p => p.id === maker)), n = s.length;
  return Array.from({ length: n }, (_, k) => s[((i - 1 - k) % n + n) % n]);
}
export const mainChar = (sc, pid) => vals(sc.chars).find(c => c.pid === pid && c.role !== 'secondary');
export function sceneWaiting(g, sc) {
  if (isSolo(g)) return null;
  const o = sceneOrder(g, sc.maker);
  if (sc.status === 'cast') return o.find(p => !mainChar(sc, p.id)) || null;
  if (sc.status === 'thoughts') return o.find(p => mainChar(sc, p.id) && !mainChar(sc, p.id).thought) || null;
  return null;
}
// ---------- rounds, breaks and hearts ----------
/** The told Scene the table votes on right now. */
export const judged = g => { const s = g.poll?.kind === 'tone' && g.scenes?.[g.poll.scene]; return s?.status === 'judge' ? { ...s, id: g.poll.scene, type: 'scene' } : null; };
/** Rounds that are left in this session, the running one included. null when nobody counts. */
export const roundsLeft = g => { const u = g.session?.until; return u ? Math.max(0, u - (g.turn?.round || 1) + 1) : null; };
export const roundsOver = g => g.phase === 'play' && g.turn?.step === 'focus' && roundsLeft(g) === 0;
/** The table takes a break after a round, if it wants breaks at all. */
export const resting = g => g.phase === 'play' && g.turn?.step === 'focus' && !!g.rest?.round && roundCards(g, g.rest.round).length > 0;
/** Everything made in one round, the card for the Legacy included. */
export const roundCards = (g, r) => { const f = vals(g.focuses).filter(x => x.round === r).sort((a, b) => b.at - a.at)[0]; return f ? allCards(g).filter(c => !c.bookend && (c.focus === f.id || (!c.focus && c.at >= f.at))).sort((a, b) => a.at - b.at) : []; };
export const madeList = g => sorted(g.turn?.made, 'n');
export function endTurnPatch(g) {
  const t = g.turn;
  if (t.step === 'make') {
    if ((t.i || 0) + 1 < sequence(g).length) return { 'turn/i': (t.i || 0) + 1, 'turn/made': null };
    return { 'turn/step': 'legacy', 'turn/i': 0, 'turn/made': null };
  }
  if (t.step === 'legacy') return { 'turn/step': 'explore', 'turn/made': null };
  if (t.step === 'explore') return { turn: { round: (t.round || 1) + 1, lens: leftOf(g, t.lens).id, step: 'focus', i: 0 }, legacyDrop: null, ...(!isSolo(g) && g.settings?.rest !== false ? { rest: { round: t.round || 1 } } : {}) };
  return { 'turn/step': 'make', 'turn/i': 0, 'turn/made': null };
}
/** Passing a turn. Without a Focus nothing can be made, so passing that step hands the Lens on. */
export const skipPatch = g => (g.turn?.step === 'focus' ? { 'turn/lens': leftOf(g, g.turn.lens).id } : endTurnPatch(g));
export const canSkip = g => g.phase === 'play' && !activeScene(g) && (g.turn?.step !== 'focus' || seats(g).length > 1);
/** May this player change a drawing, arrow, text or note of somebody else? Its maker decides. The rules check the same. */
export function mayTouchNote(g, pid, n) {
  if (!pid || !n.by || n.by === pid) return !!pid; const p = g.players?.[n.by];
  return !p?.share || p.share === 'all' || (p.share === 'some' && !!p.allow?.[pid]);
}
/** Rule reminders for adding a card. Empty array = all clear. */
export function warnings(g, me, kind, { parent, played, text } = {}) {
  const w = [], who = id => g.players?.[id]?.name || 'Someone';
  if (g.phase === 'setup') {
    if (g.setupStep !== 3) w.push('The first pass comes after the Palette.');
    else if (g.firstPass?.[me]) w.push('You already added your card for the first pass. Each player adds one.');
    else if (kind === 'scene') w.push('The first pass is for Periods and Events. Scenes start with regular play.');
  } else {
    const a = actorId(g), t = g.turn, made = madeList(g);
    if (a !== me) w.push(`It is ${who(a)}'s turn. Only the current player adds to the history.`);
    else if (t.step === 'focus') w.push('Choose a Focus first, so everything this round has something to relate to.');
    else if (t.step === 'legacy') w.push('Choose a Legacy first, then explore one.');
    else if (t.step === 'explore') {
      if (kind === 'period') w.push('A Legacy is explored with an Event or a dictated Scene, not a Period.');
      if (kind === 'scene' && played) w.push('A Legacy is explored with a dictated Scene, not a played one.');
      if (made.length) w.push('You already explored a Legacy this round.');
    } else if (made.length) {
      const nest = sequence(g)[t.i || 0]?.nest;
      if (!nest) w.push('You already made one thing this turn. Only the Lens can add two.');
      else if (made.length > 1) w.push('You already made two things this turn.');
      else if (parent !== made[0].id) w.push('The Lens can add two things only when the second sits inside the first.');
    }
  }
  for (const b of bannedHits(g, text)) w.push(`"${b}" is in the No column of the Palette.`);
  return w;
}
/** The name of the table, or its big picture while it has none. */
export const nameOf = g => g.name || g.bigPicture || '';
/** Before the first pass there is nothing to look at yet: the table shows the lobby or the setup alone. */
export const curtain = g => g.phase === 'lobby' || (g.phase === 'setup' && (g.setupStep || 0) < 3);
/** Whoever adds to the Palette now. It goes around, past those who have passed, until everybody has. */
export function paletteTurn(g) {
  const s = seats(g), out = g.setup?.pass || {}, open = s.filter(p => !out[p.id]); if (!open.length) return null;
  const i = s.findIndex(p => p.id === g.setup?.at); if (i < 0) return open[0].id;
  return [...s.slice(i), ...s.slice(0, i)].find(p => !out[p.id]).id;
}
/** The patch after a player's go at the Palette: they added something, or they have nothing to add. The last pass ends it. */
export function palettePatch(g, pid, pass) {
  const s = seats(g), out = { ...g.setup?.pass, ...(pass && { [pid]: true }) }, i = s.findIndex(p => p.id === pid), next = [...s.slice(i + 1), ...s.slice(0, i + 1)].find(p => !out[p.id]);
  return { ...(pass && { ['setup/pass/' + pid]: true }), 'setup/at': next?.id || null, ...(next ? {} : { setupStep: 3 }) };
}
export const palOpen = g => g.phase !== 'play' || g.settings?.palEdit !== false;

// ---------- pushes ----------
export function pushStage(g, p) {
  if (!p) return null;
  if (p.votes) return 'result';
  const s = seats(g), props = vals(p.props);
  if (p.votingOpen || s.every(x => p.props?.[x.id] || p.pass?.[x.id])) return props.length < 2 ? 'uncontested' : 'vote';
  return 'proposals';
}
export function tally(g, p, scene) {
  const props = vals(p.props), sum = {}; props.forEach(x => (sum[x.id] = 0));
  Object.values(p.votes || {}).forEach(v => Object.entries(v.v || {}).forEach(([k, n]) => { if (sum[k] != null) sum[k] += n; }));
  const top = Math.max(0, ...Object.values(sum));
  const tied = props.filter(x => sum[x.id] === top).map(x => x.id);
  const order = scene ? sceneOrder(g, scene.maker).map(x => x.id) : tied;
  const winner = order.find(x => tied.includes(x)) || tied[0];
  return { sum, winner, tie: tied.length > 1 };
}
export function toneLean(g, sc) {
  const v = Object.values(sc.lean || {}), l = v.filter(x => x === 'light').length, k = v.length - l;
  const ev = g.events?.[sc.event]?.tone;
  if (l === k) return { tone: ev === 'light' ? 'dark' : 'light', why: v.length ? 'tie' : 'none' };
  return { tone: l > k ? 'light' : 'dark', why: 'majority' };
}

// ---------- new game ----------
export const PLAYER_COLORS = ['#DB6B5C', '#CF952F', '#3F8586', '#7D8B47', '#8E5F8C', '#4F6FA3'];
export const defaults = solo => ({ guide: 'guide', extendTwo: true, mood: 5, soloTurns: 3, legacyCap: 3, oracle: solo, ...(solo ? { skip: false } : { idleMin: 60, skip: false, palEdit: false, rest: true }) });
export function newGame({ mode, player, uid, name, settings }) {
  const solo = mode === 'solo', pid = solo ? rid(8) : uid; // at a shared table the seat is the player, so nobody else can sit in it
  return {
    pid,
    game: {
      v: solo ? 1 : 2, mode, createdAt: Date.now(), ...(solo ? { hostUid: 'local' } : { hostUid: uid }), phase: solo ? 'setup' : 'lobby', setupStep: 0, bigPicture: '', ...(name ? { name } : {}),
      settings: { ...defaults(solo), ...settings },
      players: { [pid]: { name: player.name, color: player.color || PLAYER_COLORS[0], ord: 1 } },
      members: solo ? { local: { pid } } : { [uid]: { role: 'player', via: 'host', at: Date.now() } },
      periods: { start: { ord: 0, bookend: 'start', title: '', desc: '', tone: 'light', at: Date.now() }, end: { ord: 10000, bookend: 'end', title: '', desc: '', tone: 'dark', at: Date.now() } },
    },
  };
}

// ---------- oracle ----------
export const SEEDS = [
  'Rival river cities learn to share one crown', 'A sleeping machine wakes and is mistaken for a god', 'Exiles build a homeland on the back of a drifting giant',
  'The sea retreats, and everyone races to claim the new land', 'A single plague remakes who is allowed to rule', 'Dragons teach humans to write, then regret it',
  'The first city on the moon outlives the nation that built it', 'An empire forgets what its great wall was meant to keep out', 'Magic is discovered, taxed, outlawed and finally mourned',
  'Two species sharing one planet stop being able to talk to each other', 'A prophecy is passed down, with one word changed every generation', 'The last forest becomes the most powerful state on Earth',
];
export const DOMAINS = ['Power', 'Faith', 'Trade', 'Family', 'Knowledge', 'Nature', 'War', 'Art'];
export const VERBS = ['betrays', 'inherits', 'uncovers', 'forbids', 'rebuilds', 'abandons', 'imitates', 'unites', 'sells', 'hides', 'forgives', 'corrupts', 'outlives', 'worships', 'steals', 'renames', 'divides', 'rescues', 'misreads', 'sacrifices'];
export const WHO = ['a trusted servant', 'the wrong heir', 'a border town', 'an old rival', 'a secret order', 'the last witness', 'a foreign guest', 'the common crowd', 'a child nobody noticed', 'a retired hero', 'the guild that profits', 'a grieving parent', 'an exile who returned', 'the official record', 'a machine or tool', 'the youngest believer', 'a famous liar', 'a loyal enemy', 'the ones who stayed', 'someone already dead'];
export const WHAT = ['an old promise', 'a sacred place', 'the only map', 'a dangerous truth', 'a borrowed name', 'a broken law', 'the winter stores', 'a forgotten debt', 'a perfect copy', 'a public celebration', 'the way home', 'a weapon no one can use', 'a song or symbol', 'the founding myth', 'a peace nobody wanted', 'a hidden door', 'the seat of power', 'an unlikely friendship', 'a miracle cure', 'what everyone agreed never to mention'];
export const TWISTS = ['It happens in front of everyone.', 'Nobody learns the truth for generations.', 'It was an accident.', 'It works, but not for the reason they think.', 'The price is paid by someone else.', 'Someone tries to undo it.', 'It had all been done before.', 'It starts as a joke.', 'The victims thank them for it.', 'Only one person objects.'];
const pick = a => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];
export const inspire = () => ({ domain: pick(DOMAINS), who: pick(WHO), verb: pick(VERBS), what: pick(WHAT), twist: pick(TWISTS) });
export const STARTERS = ['Why does ___ do the one thing they swore not to?', 'What did ___ give up to get ___?', 'Does ___ keep the secret, even though it would save ___?', 'Who really gave the order to ___?', 'What does ___ find that nobody was meant to see?', 'Why does nobody stop ___?'];
export const CATS = { characters: 'Characters', artifacts: 'Artifacts', locations: 'Locations', factions: 'Factions', lore: 'Lore' };
// Groups are made once per category and then picked from a list.
export const groupsOf = (g, cat) => {
  const own = g.groupsSet?.[cat] || g.groups?.[cat] ? sorted(g.groups?.[cat]) : cat === 'characters' ? raw([{ id: 'main', name: 'Main', ord: 1 }, { id: 'side', name: 'Side', ord: 2 }]) : [];
  const extra = [...new Set(vals(g.codex).filter(e => e.cat === cat && e.group && !own.some(o => o.name === e.group)).map(e => e.group))];
  return [...own, ...extra.map((name, i) => ({ id: 'x' + i, name, ord: 1000 + i }))];
};
export const saveGroups = (cat, list) => ({ ['groupsSet/' + cat]: true, ['groups/' + cat]: Object.fromEntries(list.map((x, i) => [/^x\d+$/.test(x.id) ? rid(6) : x.id, { name: x.name, ord: i + 1 }])) });
/** Traits that are ready to fill in, then more that can be added with one click. */
export const TRAITS = raw({
  characters: [['Age', 'Race', 'Gender', 'Occupation', 'Home'], ['Appearance', 'Personality', 'Goal', 'Fear', 'Secret', 'Family', 'Skills', 'Status']],
  locations: [['Population', 'Climate', 'Ruler', 'Known for', 'Status'], ['Founded', 'Language', 'Religion', 'Economy', 'Defenses', 'Dangers', 'Landmarks']],
  artifacts: [['Type', 'Maker', 'Current owner', 'Power', 'Status'], ['Material', 'Origin', 'Cost of use', 'Appearance', 'Location', 'Weakness']],
  factions: [['Leader', 'Members', 'Base', 'Goal', 'Enemies'], ['Allies', 'Founded', 'Symbol', 'Beliefs', 'Methods', 'Resources']],
  lore: [['Type', 'Origin', 'Who knows it', 'Is it true?'], ['First recorded', 'Consequences', 'Forbidden to', 'Different versions']],
});
export const CAT_ONE = { characters: 'Character', artifacts: 'Artifact', locations: 'Location', factions: 'Faction', lore: 'Lore' };

// ---------- a new game out of an old one (page 70 of the book) ----------
/** The cards that go along: the Events in their new places, with their finished Scenes. */
export const spawnCards = (g, ends) => ['start', 'end'].flatMap(k => ends[k].events).flatMap(id => (g.events?.[id] ? [{ ...g.events[id], id, type: 'event' }, ...scenesOf(g, id).filter(s => !isLiveScene(s) && s.status !== 'judge').map(s => ({ ...s, type: 'scene' }))] : []));
/** The worldbuilding pages these cards and Periods speak of. */
export const spawnPages = (g, ends, from) => { const cs = [...from.map(id => ({ ...g.periods[id], id, type: 'period' })), ends.start, ends.end, ...spawnCards(g, ends)]; return vals(g.codex).filter(e => cs.some(c => entryOnCard(e, c))); };
/** One Period cut in two, or two neighbours as the new start and end. `ends` holds both new Periods with the Events that go there, `from` the old Periods.
 *  The old game is only read. Everybody but the one who opens it leaves their seat: new players sit down on their own. */
export function spawnGame(g, { ends, from, palette = true, pages = true, me, name, book }) {
  const now = Date.now(), who = me || rid(8), cards = spawnCards(g, ends), codex = pages ? spawnPages(g, ends, from) : [], here = new Set(codex.map(e => e.id)), pick = (o, ok) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => ok(k, v)));
  const bare = ({ id, type, focus, legacy, link, round, links, ...c }) => ({ ...c, ...(links && { links: pick(links, k => here.has(k)) }) }), all = f => Object.fromEntries(cards.filter(c => c.type === f).map(c => [c.id, bare(c)]));
  const side = Object.fromEntries(['start', 'end'].flatMap(k => ends[k].events.map(id => [id, k]))), events = all('event'), scenes = all('scene'), first = g.periods[from[0]];
  for (const k in events) events[k].period = side[k];
  for (const k in scenes) if (scenes[k].chars) scenes[k].chars = Object.fromEntries(Object.entries(scenes[k].chars).map(([i, c]) => [i, c.codex && !here.has(c.codex) ? { ...c, codex: null } : c]));
  const bookend = (k, ord) => { const { title = '', desc = '', tone, why, by } = ends[k]; return { ord, bookend: k, title, desc, tone, at: now, ...(why && { why }), ...(by && { by }) }; };
  const cats = new Set(codex.map(e => e.cat)), groups = Object.fromEntries(Object.entries(g.groups || {}).filter(([c]) => cats.has(c)).map(([c, l]) => [c, pick(l, (_, x) => codex.some(e => e.cat === c && e.group === x.name))]).filter(([, l]) => has(l)));
  const game = {
    createdAt: now, setupStep: 0, bigPicture: from.length === 1 ? first.title || '' : '', name: String(name || first.title || nameOf(g)).slice(0, 60),
    periods: { start: bookend('start', 0), end: bookend('end', 10000) }, events, scenes,
    ...(palette && has(g.palette) && { palette: g.palette }), ...(codex.length && { codex: Object.fromEntries(codex.map(({ id, ...e }) => [id, { ...e, ...(e.with && { with: pick(e.with, k => here.has(k)) }) }])), ...(has(groups) && { groups }), groupsSet: pick(g.groupsSet, k => cats.has(k)) }),
    ...(book && { book: { [rid()]: { t: book.slice(0, 4000), by: who, at: now } } }),
  };
  const text = JSON.stringify(game), players = pick(g.players, k => k === who || text.includes(`"${k}"`)); for (const k in players) players[k] = { ...players[k], left: k !== who };
  if (!players[who]) players[who] = { name: '', color: PLAYER_COLORS[0], ord: 1 };
  // the hidden accounts of a shared table stay there: in the copy everybody gets a plain id
  let out = JSON.stringify({ game: { ...game, players }, me: who }); for (const k of Object.keys(players)) if (k.length > 15) out = out.replaceAll(JSON.stringify(k), JSON.stringify(rid(8)));
  return JSON.parse(out);
}

// ---------- export ----------
const html2md = h => String(h || '').replace(/<br\s*\/?>/g, '\n').replace(/<\/?(b|strong)>/g, '**').replace(/<\/?(i|em)>/g, '*').replace(/<h2>/g, '\n\n##### ').replace(/<h3>/g, '\n\n###### ').replace(/<li>/g, '\n- ').replace(/<blockquote>/g, '\n\n> ').replace(/<hr>/g, '\n\n---\n\n').replace(/<a href="(https?:[^"]*)">(.*?)<\/a>/g, '[$2]($1)').replace(/<\/(p|h2|h3|ul|ol|blockquote)>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
const toneSay = c => `${c.tone === 'dark' ? 'Dark' : 'Light'}: ${c.why.replace(/\n+/g, ' ')}`;
export function toMarkdown(g) {
  const t = x => (x === 'dark' ? '●' : '○'), o = [];
  o.push(`# ${nameOf(g) || 'Untitled history'}`, '', ...(g.name && g.bigPicture ? [`*${g.bigPicture}*`, ''] : []), `Players: ${seats(g).map(p => p.name).join(', ')}`, '', '○ Light, ● Dark', '');
  const pal = vals(g.palette);
  if (pal.length) o.push('## Palette', '', `**Yes:** ${pal.filter(p => p.side === 'yes').map(p => p.text).join(', ') || '-'}`, '', `**No:** ${pal.filter(p => p.side === 'no').map(p => p.text).join(', ') || '-'}`, '');
  o.push('## History', '');
  for (const p of periodsOf(g)) {
    o.push(`### ${t(p.tone)} ${p.title || 'Untitled'}${p.bookend ? ` (${loc(p.bookend)})` : ''}`, ''); if (p.desc) o.push(p.desc, ''); if (p.why) o.push(`*${toneSay(p)}*`, '');
    for (const e of eventsOf(g, p.id)) {
      o.push(`- ${t(e.tone)} **${e.title}**${e.desc ? `: ${e.desc.replace(/\n+/g, ' ')}` : ''}${e.why ? ` (${toneSay(e)})` : ''}`);
      for (const s of scenesOf(g, e.id)) {
        o.push(`  - ${t(s.tone)} *${s.question}*${s.setting ? ` (${s.setting.replace(/\n+/g, ' ')})` : ''}`);
        if (s.text) o.push(`    - ${s.text.replace(/\n+/g, ' ')}`);
        for (const l of sorted(s.log, 'at')) o.push(`    - ${l.name ? `${l.name}: ` : ''}${l.t.replace(/\n+/g, ' ')}`);
        o.push(`    - **Answer:** ${s.answer || (s.status === 'moot' ? 'Left unanswered' : 'Still open')}${s.why ? ` (${toneSay(s)})` : ''}`);
      }
    }
    o.push('');
  }
  const f = sorted(g.focuses, 'at'); if (f.length) o.push('## Focuses', '', ...f.map((x, i) => `${i + 1}. ${x.text} (${g.players?.[x.by]?.name || '?'})`), '');
  const l = legs(g); if (l.length) o.push('## Legacies', '', ...l.map(x => `- ${x.text} (${g.players?.[x.by]?.name || '?'})`), '');
  const b = sorted(g.book, 'at'); if (b.length) o.push('## Notebook', '', ...b.map(x => `- ${x.done ? '~~' : ''}${x.t.replace(/\n+/g, ' ')}${x.done ? '~~' : ''} (${g.players?.[x.by]?.name || '?'})`), '');
  const c = vals(g.codex);
  if (c.length) { o.push('## Worldbuilding', ''); for (const k in CATS) { const m = c.filter(e => e.cat === k); if (!m.length) continue; o.push(`### ${CATS[k]}`, ''); for (const e of m) { o.push(`- **${e.name}**${e.role ? ` (${e.role})` : ''}${e.desc ? `: ${e.desc.replace(/\n+/g, ' ')}` : ''}`); sorted(e.traits, 'n').forEach(x => o.push(`  - ${loc(x.k)}: ${x.v}`)); if (e.body) o.push('', html2md(e.body), ''); } o.push(''); } }
  return o.join('\n');
}
