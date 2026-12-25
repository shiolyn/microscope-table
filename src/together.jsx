// What the table does together between the cards: sessions and their rounds, votes, the short break, hearts and stars, the notebook.
import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, Heart, Minimize2, NotebookPen, Pencil, Play, Power, Star, Trash2, Vote, X } from 'lucide-preact';
import * as M from './model.js';
import { locale } from './i18n.js';
import { ls } from './store.js';
import { useT, Avatar, Who, Dots, Tone, Field, Text, Modal, Why, WhyField, Sure, toast, KIND } from './core.jsx';
import { Box } from './motion.jsx';
import { Linked } from './rich.jsx';

const hereOf = store => id => store.kind === 'local' || Object.values(store.peers).some(v => v.pid === id);
/** The host decides. Without the host an admin does, and without both everybody may. */
const leads = store => { const g = store.game, here = hereOf(store), adm = Object.keys(g.managers || {}).filter(u => here(u)); return store.canPlay && (store.isHost || (!here(g.hostUid) && (g.managers?.[store.pid] || !adm.length))); };

// ---------- session ----------
/** Starting a session, or looking after the running one. */
export function SessionDlg() {
  const { store, ui } = useT(), g = store.game, live = store.live, left = M.roundsLeft(g), [n, setN] = useState(live && left ? String(left) : ''), close = () => ui.set({ dlg: null }), num = Math.min(99, Math.max(0, parseInt(n, 10) || 0)), st = M.seats(g).length, seq = M.sequence({ ...g, turn: g.turn || { lens: M.seats(g)[0]?.id } }).length;
  const go = async () => { if (live) await store.setRounds(num); else await store.startSession(num); close(); };
  return <Modal title={live ? 'Session' : 'Start session'} onClose={close} small>
    <Field label={live ? 'Rounds still to play' : 'How many rounds?'} hint="Leave it empty to play without counting."><input class="numin" type="number" min="1" max="99" value={n} autofocus onInput={e => setN(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && go()} /></Field>
    <p class="hint">One round is one Focus: with {st} players that is {seq} turns and a Legacy.</p>
    <div class="row end">{live && <button class="btn danger" onClick={async () => { await store.endSession(); close(); ui.set({ panel: null }); }}><Power />End the session</button>}<span class="grow" /><button class="btn primary" onClick={go}>{live ? 'Save' : <><Play />Start</>}</button></div>
    {live && g.phase === 'play' && g.turn?.step !== 'focus' && <p class="hint">The book suggests finishing the round and its Legacy phase first.</p>}
  </Modal>;
}
/** In the bar at the bottom: rounds that are left for everybody, the switch for whoever runs the table. */
export function Rounds() {
  const { store } = useT(), g = store.game, left = store.live ? M.roundsLeft(g) : null, key = store.id + (g.session?.openedAt || 0) + (g.turn?.round || 0), [shut, set] = useState(ls.get('lastRound')); if (!left) return null;
  return <span class={'rounds' + (left === 1 ? ' last' : '')} title={left === 1 ? 'Last round' : `${left} rounds left`}><b>{left}</b><small>{left === 1 ? 'round left' : 'rounds left'}</small>{left === 1 && g.phase === 'play' && shut !== key && <Box kind="rise" class="panel bubble" role="status"><span>This is the last Focus. Play towards an ending.</span><button class="icon ghost" aria-label="Close" onClick={() => { ls.set('lastRound', key); set(key); }}><X /></button></Box>}</span>;
}
export function SessionBtn() {
  const { store, ui } = useT(); if (store.kind !== 'cloud' || !store.runs || store.stale) return null;
  return <button class={'btn sessbtn' + (store.live ? ' on' : '')} title={store.live ? 'Session: rounds, or end it' : 'Start session'} aria-label={store.live ? 'Session' : 'Start session'} onClick={() => ui.set({ dlg: 'session' })}>{store.live ? <Power /> : <Play />}</button>;
}

// ---------- a window for the whole table ----------
/** It darkens the page, but can be put aside: nobody is ever locked out of the table. */
function Together({ id, title, wide, children }) {
  const { ui } = useT(), aside = ui.s.aside === id;
  if (aside) return null; // AsidePill keeps it in sight
  return <Box kind="scrim" class="scrim"><div class={'modal together' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button class="icon ghost" aria-label="Put aside" title="Put aside" onClick={() => ui.set({ aside: id })}><Minimize2 /></button></header><div class="modal-body">{children}</div></div></Box>;
}
const Votes = ({ who }) => { const { store } = useT(); return <span class="vw">{who.map(id => <Avatar key={id} p={store.game.players?.[id]} size={22} />)}</span>; };

/** A told Scene is read out to everybody, and the table decides together whether it was Light or Dark. */
function Judge({ sc }) {
  const { store } = useT(), g = store.game, me = store.pid, st = M.seats(g), here = hereOf(store), lean = M.toneLean(g, sc), base = `scenes/${sc.id}/`, mine = sc.by === me, boss = here(sc.by) && st.some(p => p.id === sc.by) ? mine : leads(store), wait = st.filter(p => here(p.id) && !sc.lean?.[p.id]), [why, setWhy] = useState(sc.why || '');
  const end = () => store.commit({ [base + 'status']: 'done', [base + 'tone']: lean.tone, [base + 'why']: why.trim() || null, poll: null });
  return <Together id={'t' + sc.id} title="Light or Dark?">
    <p class="hint"><Who p={g.players?.[sc.by]} /> told a Scene. Talk about it, then say how it feels to you.</p>
    <h3 class="serif jq">{sc.question}</h3>{sc.setting && <p class="jset">{sc.setting}</p>}{sc.text && <p class="pre jt"><Linked t={sc.text} /></p>}<p class="ja"><b>Answer</b> <Linked t={sc.answer} /></p>
    <div class="leans big2">{['light', 'dark'].map(k => <button key={k} class={'lean ' + k + (sc.lean?.[me] === k ? ' on' : '')} aria-pressed={sc.lean?.[me] === k} disabled={!store.canPlay} onClick={() => store.commit({ [base + 'lean/' + me]: sc.lean?.[me] === k ? null : k }, { undo: false })}><Tone t={k} />{k === 'light' ? 'Light' : 'Dark'}<Votes who={st.filter(p => sc.lean?.[p.id] === k).map(p => p.id)} /></button>)}</div>
    <p class="hint">{lean.why === 'majority' ? `The table leans ${lean.tone === 'light' ? 'Light' : 'Dark'}.` : `${lean.why === 'tie' ? 'It is a tie' : 'Nobody has leaned yet'}, so it becomes the opposite of the Event: ${lean.tone === 'light' ? 'Light' : 'Dark'}.`}{wait.length > 0 && <> Not decided yet: {wait.map(p => p.name).join(', ')}<Dots /></>}</p>
    {boss ? <><WhyField tone={lean.tone} value={why} onInput={setWhy} /><div class="row end"><button class="btn primary" onClick={end}><Check />{lean.tone === 'light' ? 'It is Light' : 'It is Dark'}</button></div></> : <p class="hint waitline"><Who p={here(sc.by) ? g.players?.[sc.by] : g.players?.[g.hostUid]} /> closes the vote when everybody is ready.</p>}
  </Together>;
}

// ---------- hearts and stars ----------
/** How often a card was loved. Small and pale, so that it never competes with the card. */
export function Loved({ c }) {
  const { store } = useT(), g = store.game, l = g.likes?.[c.id]; if (!l || !(l.h || l.s) || (M.resting(g) && M.roundCards(g, g.rest.round).some(x => x.id === c.id))) return null;
  return <span class="loved" title="What the table gave this card">{l.h > 0 && <i><Heart />{l.h}</i>}<i><Star />{l.s}</i></span>;
}
const Stars = ({ v, set, off }) => <span class="stars" role="group" aria-label="Stars">{[1, 2, 3].map(k => <button key={k} class={k <= v ? 'on' : ''} disabled={off} aria-label={`${k} of 3 stars`} aria-pressed={v === k} onClick={() => set(v === k ? 0 : k)}><Star /></button>)}</span>;
/** Stars for one card, also long after its round. Given once, they stay. */
export function RateRow({ c }) {
  const { store } = useT(), g = store.game, [v, set] = useState(0), had = store.rated?.[c.id]; useEffect(() => set(0), [c.id]);
  if (store.kind !== 'cloud' || !store.pid || store.stale || c.by === store.pid || c.bookend || M.isLiveScene(c) || c.status === 'judge') return null;
  if (had) return <div class="raterow"><span class="lab">You gave</span>{had.h && <Heart class="hon" />}<Stars v={had.s} off set={() => {}} /></div>;
  return <div class="raterow"><span class="lab">Your stars</span><Stars v={v} set={set} />{v > 0 && <button class="btn mini" onClick={async () => { if (await store.rate(c.id, v, false, g.turn?.round || 0)) toast('Your stars are on the card. They cannot be changed any more.'); }}>Give</button>}</div>;
}
/** After a round: what did you like? One heart, and stars for as many cards as you want. */
function RestCards({ round, picks, setPicks }) {
  const { store } = useT(), g = store.game, me = store.pid, l = M.roundCards(g, round), f = M.vals(g.focuses).find(x => x.round === round), done = !!g.rest?.ready?.[me];
  const star = (id, s) => setPicks(p => { const o = { ...p }; s ? (o[id] = { s }) : delete o[id]; return o; }), heart = id => setPicks(p => { const on = p[id]?.h, o = Object.fromEntries(Object.entries(p).map(([k, x]) => [k, x.h ? { s: x.s } : x])); if (!on) o[id] = { s: 3, h: true }; return o; });
  return <><p>Round {round} is over: <b class="serif">{f?.text}</b></p>{!done && <p class="hint">Give one heart to the card you loved most, and one to three stars to any others. Both are optional. Nobody ever sees who gave what.</p>}
    <div class="brk">{l.map(c => { const own = c.by === me, v = store.rated?.[c.id] || picks[c.id] || {}, off = own || done || !!store.rated?.[c.id]; return <div key={c.id} class={'bc ' + (c.tone || '')}><span class="k">{KIND[c.type]}</span><b>{c.title || c.question}</b><div class="rate">{own ? <small>Your card</small> : <><button class={'heart' + (v.h ? ' on' : '')} disabled={off} aria-pressed={!!v.h} aria-label="My favourite" title="My favourite" onClick={() => heart(c.id)}><Heart /></button><span class="grow" /><Stars v={v.s || 0} off={off || v.h} set={s => star(c.id, s)} /></>}</div></div>; })}</div></>;
}
const Ready = ({ map }) => { const { store } = useT(), st = M.seats(store.game), here = hereOf(store); return <div class="passes rdy">{st.filter(p => here(p.id) || map?.[p.id]).map(p => <span key={p.id} class={map?.[p.id] ? 'in' : ''}><Avatar p={p} size={24} />{p.name}{map?.[p.id] ? <Check /> : <Dots />}</span>)}</div>; };

/** Between two rounds: the break, and after the last planned round the question whether to go on. */
function Between() {
  const { store } = useT(), g = store.game, me = store.pid, st = M.seats(g), here = hereOf(store), lead = leads(store), rest = M.resting(g), over = M.roundsOver(g), round = rest ? g.rest.round : (g.turn?.round || 1) - 1, [picks, setPicks] = useState({}), [n, setN] = useState(''), ready = g.rest?.ready || {}, v = g.poll?.['r' + round] || {}, final = store.runs && (store.isHost || !here(g.hostUid)), mine = ready[me];
  const send = async skip => { if (!skip) for (const id in picks) if (!store.rated?.[id]) await store.rate(id, picks[id].s, !!picks[id].h, round); await store.commit({ ['rest/ready/' + me]: true }, { undo: false }); };
  const everyone = rest && !over && st.some(p => here(p.id)) && st.every(p => !here(p.id) || ready[p.id]), first = everyone && Object.keys(store.peers).filter(u => store.peers[u].pid).sort()[0] === store.cid;
  useEffect(() => { if (!first) return; const t = setTimeout(() => store.commit({ rest: null }, { undo: false }), 900); return () => clearTimeout(t); }, [first]);
  const say = k => store.commit({ [`poll/r${round}/${me}`]: v[me] === k ? null : k }, { undo: false }), num = Math.max(0, parseInt(n, 10) || 0);
  const goOn = () => store.setRounds(Math.min(99, num), { poll: null, rest: null }), stop = async () => { await store.commit({ poll: null, rest: null }, { undo: false }); await store.endSession(); };
  return <Together id={'r' + round + (over ? 'e' : '')} title={over ? 'The planned rounds are over' : 'A short break'} wide={rest}>
    {rest && <><RestCards round={round} picks={picks} setPicks={setPicks} />{mine ? !over && <p class="hint waitline">Sent. It goes on when everybody is ready.</p> : <div class="row end"><button class="btn" onClick={() => send(true)}>Skip</button><button class="btn primary" onClick={() => send(false)}>{Object.keys(picks).length ? 'Send, I am ready' : 'I am ready'}</button></div>}<Ready map={ready} />{!over && lead && <div class="row end"><button class="btn mini quiet" onClick={() => store.commit({ rest: null }, { undo: false })}>Go on without waiting</button></div>}</>}
    {over && <div class="ending"><h3>Do you want to go on?</h3><div class="leans big2">{[['more', 'Go on'], ['enough', 'Enough for today']].map(([k, l]) => <button key={k} class={'lean' + (v[me] === k ? ' on' : '')} aria-pressed={v[me] === k} disabled={!store.canPlay} onClick={() => say(k)}>{l}<Votes who={st.filter(p => v[p.id] === k).map(p => p.id)} /></button>)}</div>
      {final ? <><Field label="If you go on: how many more rounds?" hint="Leave it empty to play without counting."><input class="numin" type="number" min="1" max="99" value={n} onInput={e => setN(e.currentTarget.value)} /></Field><div class="row end"><button class="btn" onClick={stop}><Power />End the session</button><button class="btn primary" onClick={goOn}><Play />Go on</button></div><p class="hint">The vote is a wish. The last word is yours.</p></> : <p class="hint waitline"><Who p={here(g.hostUid) ? g.players?.[g.hostUid] : g.players?.[Object.keys(g.managers || {}).find(here)] || g.players?.[g.hostUid]} /> has the last word.</p>}</div>}
  </Together>;
}
/** One window at a time: first the vote on a told Scene, then the break. */
export function TableTalk() {
  const { store, ui } = useT(), g = store.game; if (store.kind !== 'cloud' || !store.live || !store.pid || g.phase !== 'play') return null;
  const sc = M.judged(g);
  if (sc) return <Judge key={sc.id} sc={sc} />;
  return M.resting(g) || M.roundsOver(g) ? <Between key={g.turn?.round} /> : null;
}

/** The window that was put aside waits above the players. */
export function AsidePill() {
  const { store, ui } = useT(), g = store.game, id = ui.s.aside, sc = M.judged(g), over = M.roundsOver(g), round = M.resting(g) ? g.rest.round : (g.turn?.round || 1) - 1; if (!id || !store.live) return null;
  const title = sc ? id === 't' + sc.id && 'Light or Dark?' : (M.resting(g) || over) && id === 'r' + round + (over ? 'e' : '') && (over ? 'The planned rounds are over' : 'A short break');
  return title ? <Box kind="rise" class="panel offer aside"><Vote /><span>{title}</span><button class="btn mini primary" onClick={() => ui.set({ aside: null })}>Open</button></Box> : null;
}

// ---------- notebook ----------
function Entry({ x }) {
  const { store } = useT(), g = store.game, may = store.canWrite && (x.by === store.pid || store.runs), [ed, setEd] = useState(null), at = 'book/' + x.id, put = p => store.commit(p, { undo: false });
  return <li class={'bn' + (x.done ? ' done' : '')} style={{ '--c': g.players?.[x.by]?.color }}><header><Avatar p={g.players?.[x.by]} size={20} /><Who p={g.players?.[x.by]} /><small>{new Date(x.at).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</small><span class="grow" />{may && ed == null && <><button class="icon ghost" aria-pressed={!!x.done} title={x.done ? 'Bring it back' : 'Done with it'} aria-label={x.done ? 'Bring it back' : 'Done with it'} onClick={() => put({ [at + '/done']: x.done ? null : true })}><Check /></button><button class="icon ghost" title="Edit" aria-label="Edit note" onClick={() => setEd(x.t)}><Pencil /></button><Sure label="Delete note" onYes={() => put({ [at]: null })}><Trash2 /></Sure></>}</header>
    {ed == null ? <p class="pre"><Linked t={x.t} /></p> : <><Text area rows={2} value={ed} autofocus maxLength={4000} aria-label="Edit note" onInput={setEd} /><div class="row end"><button class="btn mini" onClick={() => setEd(null)}>Cancel</button><button class="btn mini primary" disabled={!ed.trim()} onClick={() => { put({ [at + '/t']: ed.trim() }); setEd(null); }}>Save</button></div></>}</li>;
}
export const bookNews = store => M.vals(store.game.book).some(x => x.by !== store.pid && x.at > ls.get('book:' + store.id, 0));
/** Things to remember, written by everybody. Open between sessions as well. */
export function Notebook() {
  const { store, ui } = useT(), g = store.game, l = M.sorted(g.book, 'at').reverse(), [t, setT] = useState(''), [old, setOld] = useState(false), close = () => ui.set({ book: false }), add = () => { const v = t.trim(); if (!v) return; store.commit({ ['book/' + M.rid()]: { t: v, by: store.pid, at: Date.now() } }, { undo: false }); setT(''); }, done = l.filter(x => x.done), open = l.filter(x => !x.done);
  useEffect(() => { ls.set('book:' + store.id, Date.now()); return () => ls.set('book:' + store.id, Date.now()); }, [l.length]);
  return <Box tag="section" kind="dock" class="panel dock hist notebook" aria-label="Notebook"><header class="phead"><span class="kind"><NotebookPen />Notebook</span><span class="grow" /><button class="icon ghost" aria-label="Close" onClick={close}><X /></button></header><div class="pbody">
    {store.canWrite && <div class="bnew"><Text area rows={2} value={t} maxLength={4000} aria-label="New note" placeholder="Something to remember for later" onInput={setT} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); add(); } }} /><div class="row end"><button class="btn primary" disabled={!t.trim()} onClick={add}>Write it down</button></div></div>}
    {open.length ? <ul class="bnl">{open.map(x => <Entry key={x.id} x={x} />)}</ul> : <p class="empty">{M.isSolo(g) ? 'Loose threads, names and ideas that should not get lost.' : 'Loose threads, names and questions that should not get lost. Everybody reads it, also between sessions. Each player changes only their own notes.'}</p>}
    {done.length > 0 && <><button class="link" onClick={() => setOld(!old)}>{old ? 'Hide what is done' : `Show what is done (${done.length})`}</button>{old && <ul class="bnl">{done.map(x => <Entry key={x.id} x={x} />)}</ul>}</>}
  </div></Box>;
}
