// The state of the tutorial and the tour, and the small example history that both of them show. Nothing here is ever saved in a game.
import { defaults, PLAYER_COLORS } from './model.js';
import { ls, LocalStore } from './store.js';

// ---------- what is open ----------
const subs = new Set();
/** on: null, 'game' (how to play) or 'tour' (around the site). store: the table that waits behind it, if there is one. */
export const lesson = { on: null, store: null, sub(f) { subs.add(f); return () => subs.delete(f); } };
const tell = () => subs.forEach(f => f());
export function openLesson(on) { if (on && !lesson.on) lesson.phase = lesson.store?.game?.phase; lesson.on = on; if (on) ls.set('learned', true); lesson.store?.setAct(on ? { k: 'learn' } : null); tell(); }
export const setTable = store => { lesson.store = store; tell(); };

/** 'new': never saw the tutorial, so it opens by itself. 'ask': a new table offers it. 'never': the player wants none of it. */
export const lessonMode = () => (ls.get('noLesson') ? 'never' : ls.get('learned') ? 'ask' : 'new');
export const skipLessons = v => ls.set('noLesson', v || null);
/** Every table offers it once. */
export const offered = id => (ls.get('lessonAt', []) || []).includes(id);
export const setOffered = id => { if (!offered(id)) ls.set('lessonAt', [...(ls.get('lessonAt', []) || []), id].slice(-60)); };

// ---------- the example ----------
export const example = () => ({
  mode: 'table', phase: 'play', createdAt: 1, bigPicture: 'A city of lanterns drives back the night, then loses its light', name: '',
  settings: { ...defaults(false), oracle: false },
  players: { me: { name: 'You', color: PLAYER_COLORS[0], ord: 1 }, ada: { name: 'Ada', color: PLAYER_COLORS[2], ord: 2 }, kerem: { name: 'Kerem', color: PLAYER_COLORS[1], ord: 3 } },
  members: { local: { pid: 'me' } }, hostUid: 'local',
  periods: {
    start: { ord: 0, bookend: 'start', title: 'The first lantern is lit', desc: 'The night around the city is alive and hungry. One lantern holds it off, and people gather in its light.', tone: 'light', links: { city: true }, at: 1 },
    guild: { ord: 5000, title: 'The guild sells light by the hour', desc: 'Lanterns burn in every street, but only for those who can pay. The poor quarters learn to live with the dark.', tone: 'dark', by: 'ada', at: 2 },
    end: { ord: 10000, bookend: 'end', title: 'The last lantern goes out', desc: 'The walls stand empty. Nobody remembers who was meant to keep the flame.', tone: 'dark', at: 1 },
  },
  events: {
    oath: { period: 'start', ord: 1, title: 'The keepers swear never to let the flame die', tone: 'light', by: 'kerem', at: 3 },
    breaks: { period: 'guild', ord: 1, title: 'Mirel breaks her lantern in front of the guild', desc: 'She was the best lantern maker of the city. The whole street goes dark that night, and nobody is taken.', tone: 'light', why: 'People find out that the dark does not always bite.', by: 'me', round: 1, focus: 'f1', links: { guild: true }, at: 4 },
    chair: { period: 'end', ord: 1, title: 'A child finds a lantern with a name on it', tone: 'light', by: 'ada', round: 1, legacy: 'l1', links: { lamp: true }, at: 8 },
  },
  scenes: { why: { event: 'breaks', ord: 1, question: 'Why did Mirel break her own lantern?', answer: 'She had seen what the flame was fed with.', status: 'done', tone: 'dark', maker: 'kerem', by: 'kerem', round: 1, focus: 'f1', at: 5 } },
  palette: { a: { side: 'yes', text: 'The night is alive', pid: 'me', at: 1 }, b: { side: 'yes', text: 'Lanterns with names', pid: 'ada', at: 2 }, c: { side: 'no', text: 'Chosen heroes', pid: 'kerem', at: 3 }, d: { side: 'no', text: 'Guns', pid: 'me', at: 4 } },
  focuses: { f1: { text: 'Mirel, the lantern maker', by: 'ada', round: 1, at: 2 }, f2: { text: 'The oath of the keepers', by: 'me', round: 2, at: 8 } },
  legacies: { l1: { text: 'Mirel\'s broken lantern', by: 'kerem', at: 7 } },
  codex: { mirel: { name: 'Mirel', cat: 'characters', role: 'Lantern maker', desc: 'She gave every lantern a name.', by: 'ada', at: 4 }, guild: { name: 'The Lantern Guild', cat: 'factions', desc: 'It keeps the flame, and the price of it.', by: 'kerem', at: 4 }, city: { name: 'The lantern city', cat: 'locations', desc: 'Its walls end where the light ends.', by: 'me', at: 3 }, lamp: { name: 'Mirel\'s broken lantern', cat: 'artifacts', desc: 'Its glass still hums at night.', by: 'kerem', at: 7 } },
  turn: { round: 2, lens: 'me', step: 'make', i: 0, focus: 'f2' },
});
/** A table that lives in memory only. */
export class DemoStore extends LocalStore {
  constructor() { super('demo'); this.game = example(); this.status = 'ready'; }
  save() { return Promise.resolve(); }
  addLog() { return Promise.resolve(); }
  log() { return Promise.resolve([]); }
  getMedia() { return Promise.resolve(null); }
  close() {}
}
