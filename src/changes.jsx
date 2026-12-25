import { useEffect, useMemo, useState } from 'preact/hooks';
import { ChevronDown, ChevronRight, RotateCcw, Info, History, Maximize2, X } from 'lucide-preact';
import { Box } from './motion.jsx';
import * as M from './model.js';
import { cap, lang, locale, loc } from './i18n.js';
import { useT, Avatar, Modal, Seg, ask, toast, plural } from './core.jsx';
import { plain, openEntry } from './rich.jsx';
import { Thumb } from './media.jsx';

const WORD = { period: 'the Period', event: 'the Event', scene: 'the Scene', entry: 'the page' };
const FIELD = { title: loc('text'), desc: 'description', tone: loc('tone'), link: 'link to the Focus', links: 'linked pages', why: 'reason for the tone', legacy: 'Legacy', ord: loc('place'), question: 'Question', setting: loc('setting'), text: loc('story'), answer: 'Answer', name: loc('name'), cat: 'category', group: loc('group'), role: loc('role'), aka: 'other names', traits: 'key traits', cover: loc('picture'), media: 'images and videos', body: 'article', with: 'connected pages', event: 'Event it belongs to', period: 'Period it belongs to', t: loc('text') };
const SET = { skip: 'skipping turns', palEdit: 'changing the Palette during play', rest: 'the break after a round', guide: 'rule reminders', oracle: 'the Oracle', extendTwo: 'longer rounds for two', idleMin: 'quiet minutes before a session ends', soloTurns: 'turns in each Focus', legacyCap: 'Legacies to keep', mood: 'the odds of Light' };
const NOTE = { sticky: 'a note', text: 'a text', arrow: 'an arrow', pen: 'a drawing' };
const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const q = n => (n ? <b>{n}</b> : <i>untitled</i>);

function Item({ i }) {
  const w = WORD[i.t], f = list((i.f || []).map(x => FIELD[x] || x));
  if (i.a === 'media' || i.a === 'unmedia') return i.a === 'media' ? (i.x === 'video' ? <>added a video to {w} {q(i.n)}</> : <>added an image to {w} {q(i.n)}</>) : i.x === 'video' ? <>removed a video from {w} {q(i.n)}</> : <>removed an image from {w} {q(i.n)}</>;
  if (i.a === 'log') return i.back ? <>went back to an older log of {w} {q(i.n)}</> : <>corrected the log of {w} {q(i.n)}</>;
  if (w && i.back) return i.a === 'add' ? <>brought back {w} {q(i.n)}</> : <>went back to an older {f} of {w} {q(i.n)}</>;
  if (w) return i.a === 'add' ? <>added {w} {q(i.n)}</> : i.a === 'del' ? <>deleted {w} {q(i.n)}</> : i.a === 'end' ? <>concluded {w} {q(i.n)}</> : i.f?.join() === 'ord' ? <>moved {w} {q(i.n)}</> : <>changed the {f} of {w} {q(i.n)}</>;
  switch (i.t) {
    case 'palette': return i.a === 'add' ? <>put {q(i.n)} in the {i.x === 'no' ? 'No' : 'Yes'} column of the Palette</> : <>took {q(i.n)} off the Palette</>;
    case 'focus': return i.a === 'add' ? <>chose the Focus {q(i.n)}</> : <>changed the Focus {q(i.n)}</>;
    case 'legacy': return i.a === 'add' ? <>chose the Legacy {q(i.n)}</> : i.f?.includes('gone') && i.f.includes('by') ? <>picked up the Legacy {q(i.n)}</> : i.a === 'del' || i.f?.includes('gone') ? <>let go of the Legacy {q(i.n)}</> : <>changed the Legacy {q(i.n)}</>;
    case 'note': return i.a === 'add' ? <>added {NOTE[i.n] || 'a note'} on the canvas</> : i.a === 'del' ? <>deleted {NOTE[i.n] || 'a note'} on the canvas</> : <>changed {NOTE[i.n] || 'a note'} on the canvas</>;
    case 'picture': return <>changed the big picture</>;
    case 'room': return <>named the room {q(i.n)}</>;
    case 'table': return <>finished the setup and started play</>;
    case 'settings': return <>changed a setting: {SET[i.id] || i.id}</>;
    case 'groups': return <>changed the groups of {M.CATS[i.id] || i.id}</>;
    case 'session': return i.a === 'start' ? <>started the session</> : <>ended the session</>;
    case 'player': return i.a === 'sit' ? <>sat down at the table</> : i.a === 'rename' ? <>changed their name</> : i.a === 'kick' ? <>removed {q(i.n || 'a player')} from the table</> : i.a === 'host' ? <>made {q(i.n)} the host</> : i.a === 'trust' ? <>made {q(i.n)} an admin</> : <>took the admin rights of {q(i.n)} back</>;
  } return <>changed something</>;
}
/** An old or new value in words. */
function show(g, f, v) {
  if (v == null || v === '') return '';
  if (f === 'tone') return v === 'dark' ? 'Dark' : 'Light'; if (f === 'cat') return M.CAT_ONE[v] || v; if (f === 'body') return plain(v).trim(); if (f === 'cover') return 'A picture';
  if (f === 'period' || f === 'event') return M.cardName(M.cardOf(g, v)); if (f === 'ord') return '';
  if (f === 'traits') return M.sorted(v, 'n').map(x => `${loc(x.k)}: ${x.v}`).join('\n'); if (f === 'media') return M.vals(v).map(x => x.name || x.url || 'Image').join(', ');
  if (f === 'links' || f === 'with') return Object.keys(v).map(k => (g.codex?.[k]?.name || 'a deleted page') + (v[k]?.l ? ` (${v[k].l})` : '')).join(', ');
  return typeof v === 'object' ? M.sorted(v).map(x => x.name || x.text || '').filter(Boolean).join(', ') : String(v);
}
/** Long texts show only the part that differs, with a few words around it. */
export function parts(a, b) {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/); let i = 0, j = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++; while (j < A.length - i && j < B.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++;
  const cut = X => { const from = Math.max(0, i - 24), to = Math.min(X.length, X.length - j + 24); return [(from ? '… ' : '') + X.slice(from, i).join(''), X.slice(i, X.length - j).join(''), X.slice(X.length - j, to).join('') + (to < X.length ? ' …' : '')]; };
  return [cut(A), cut(B)];
}
/** Old and new in one line of text: what went is red, what came is green, the rest is just around it. */
const Delta = ({ a, b }) => { const [x, y] = parts(a, b); return a || b ? <p class="pre">{y[0]}{x[1] && <mark class="old">{x[1]}</mark>}{x[1] && y[1] && ' '}{y[1] && <mark class="new">{y[1]}</mark>}{y[2]}</p> : <p class="hint">Empty</p>; };
function Details({ e }) {
  const { store, ui } = useT(), g = store.game, [p, set] = useState(undefined), mine = store.isHost && store.canWrite;
  useEffect(() => { let on = true; store.details(e).then(x => on && set(x)).catch(() => on && set(null)); return () => { on = false; }; }, [e.id]);
  if (p === undefined) return <p class="hint chg-b">Loading</p>; if (!p) return <p class="hint chg-b">The texts of this change are no longer kept.</p>;
  const cards = Object.keys(p).some(k => M.LOCKED.has(k.split('/')[0])), gone = e.items.length === 1 && e.items[0].a === 'unmedia', del = gone ? Object.keys(p) : Object.keys(p).filter(k => p[k].o && !k.split('/')[2] && k.includes('/') && !k.startsWith('groups')), shut = cards && !store.live;
  const back = async () => {
    const pre = del.length ? null : Object.keys(p).filter(k => JSON.stringify(k.split('/').reduce((x, y) => x?.[y], g) ?? null) !== JSON.stringify(p[k].n ?? null));
    if (!(await ask({ title: del.length ? 'Bring it back?' : 'Go back to the old version?', lines: pre?.length ? ['This part was changed again later. The newer version is replaced, and stays in this list.'] : [del.length ? 'It returns to where it was.' : 'The version of now is replaced, and stays in this list.'], yes: del.length ? 'Bring it back' : 'Go back' }))) return;
    const r = await store.bringBack(p); if (r.needs.length) toast(`Bring back the ${r.needs[0] === 'period' ? 'Period' : 'Event'} it belongs to first.`); else if (r.gone.length && !r.done) toast('It was deleted later. Bring it back first, then its old version.'); else if (r.done) toast(del.length ? 'It is back.' : 'The old version is back.', ['Undo', () => store.undo()]); else if (!Object.keys(r.patch).length) toast('Nothing to do. It already looks like this.');
  };
  return <div class="chg-b">{Object.entries(p).map(([k, v]) => {
    const [root, id, f, m] = k.split('/');
    if (!f && v.o && typeof v.o === 'object' && root !== 'groups') { const t = { periods: ['title', 'desc'], events: ['title', 'desc'], scenes: ['question', 'setting', 'text', 'answer'], codex: ['name', 'desc', 'traits', 'body'], notes: ['t'] }[root] || ['text']; return <div class="chg-f" key={k}>{t.map(x => show(g, x, v.o[x])).filter(Boolean).map((x, i) => <p class="pre" key={i}>{x.length > 900 ? x.slice(0, 900) + '…' : x}</p>)}</div>; }
    if (f === 'media') { const o = m ? { [m]: v.o } : v.o || {}, n = m ? { [m]: v.n } : v.n || {}; return [...new Set([...Object.keys(o), ...Object.keys(n)])].filter(x => !o[x] !== !n[x]).map(x => { const y = n[x] || o[x]; return <div class="chg-m" key={x}><Thumb m={{ ...y, id: x }} /><span><mark class={n[x] ? 'new' : 'old'}>{n[x] ? 'Added' : 'Removed'}</mark><small>{y.type === 'video' ? y.url : y.name || 'Image'}</small></span></div>; }); }
    if (f === 'log') return <div class="chg-f" key={k}><h5>{(v.n || v.o)?.name || 'Line'}</h5><Delta a={v.o?.t || ''} b={v.n?.t || ''} /></div>;
    if (f === 'ord') return null; if (f === 'cover') return <div class="chg-m" key={k}>{v.o && <img src={v.o} alt="Old picture" class="was" />}{v.n && <img src={v.n} alt="New picture" />}<span><small>{v.o && v.n ? 'New picture' : v.n ? 'Picture added' : 'Picture removed'}</small></span></div>;
    const name = f || root;
    return <div class="chg-f" key={k}><h5>{({ bigPicture: 'Big picture', groups: 'Groups' })[root] || cap(FIELD[f] || f)}</h5><Delta a={show(g, name, v.o)} b={show(g, name, v.n)} /></div>;
  })}
    <div class="row">{mine && <button class="btn mini" disabled={shut} onClick={back}><RotateCcw />{del.length ? 'Bring it back' : 'Go back to the old version'}</button>}{e.items[0]?.t === 'entry' && g.codex?.[e.items[0].id] && <button class="btn mini" onClick={() => { ui.set({ dlg: null }); openEntry(ui, e.items[0].id); }}>Open the page</button>}{['period', 'event', 'scene'].includes(e.items[0]?.t) && M.cardOf(g, e.items[0].id) && <button class="btn mini" onClick={() => ui.set({ dlg: null, hist: false, view: 'canvas', level: 'chronicle', sel: e.items[0].id, focusOn: { id: e.items[0].id, n: Date.now() } })}>Show the card</button>}{mine && shut && <small class="hint">Cards can be brought back while a session runs.</small>}</div></div>;
}
const day = t => { const d = new Date(t), n = new Date(), s = x => x.toDateString(); return s(d) === s(n) ? 'Today' : s(d) === s(new Date(n - 864e5)) ? 'Yesterday' : d.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' }); };
const CARD = ['period', 'event', 'scene', 'palette', 'focus', 'legacy', 'note', 'picture'], WB = ['entry', 'groups'];
function List({ small }) {
  const { store, ui } = useT(), g = store.game, S = ui.s, of = S.changesOf, tab = S.view === 'codex' ? 'world' : 'cards', [n, setN] = useState(of ? 1000 : 60), [l, set] = useState(undefined), [more, setMore] = useState(false), [kind, setKind] = useState(small ? tab : 'all'), [open, setOpen] = useState(null), [since] = useState(store.since);
  useEffect(() => { if (small) setKind(tab); }, [tab]); useEffect(() => { if (of) setN(1000); setOpen(null); }, [of]);
  useEffect(() => store.watchLog(n, (x, m) => { set(x); setMore(m); }), [n, store.f]); useEffect(() => { store.fresh = 0; store.emit(); }, []);
  const rows = useMemo(() => (l || []).filter(e => (of ? e.items.some(i => i.id === of && i.t === 'entry') : kind === 'all' || e.items.some(i => (kind === 'cards' ? CARD : kind === 'world' ? WB : ['player', 'session', 'settings', 'table']).includes(i.t)))), [l, kind, of]), who = by => g.players?.[by];
  let d = '', cut = false;
  return <>{!of && <Seg small={small} label="Show" value={kind} onChange={setKind} options={[['all', small ? 'All' : 'Everything'], ['cards', 'Cards'], ['world', small ? 'World' : 'Worldbuilding'], ...(store.kind === 'cloud' ? [['table', 'Table']] : [])]} />}
    {store.noLog && <p class="note"><Info />Changes are not being recorded. The host has to paste the new database.rules.json into Firebase.</p>}
    {l === undefined ? <p class="hint chg-e">Loading</p> : l === null ? <p class="hint chg-e">The list needs a connection.</p> : !rows.length ? <p class="hint chg-e">{of ? 'No change to this page was recorded yet.' : 'Nothing here yet. Every change from now on is listed.'}</p> : <ol class="chgs">{rows.map(e => {
      const nd = day(e.at), head = nd !== d && (d = nd), isNew = since > 0 && e.at > since && e.by !== store.pid && !e.old, line = since > 0 && !cut && e.at <= since && rows[0].at > since && (cut = true), p = who(e.by), first = e.items.slice(0, 3), rest = e.items.length - 3 + (e.more || 0), s = e.items.length === 1 && e.items[0].s, on = open === e.id;
      return <li key={e.id}>{line && <p class="chg-cut"><span>You have seen everything below</span></p>}{head && <h4>{head}</h4>}<div class={'chg' + (isNew ? ' new' : '') + (on ? ' on' : '')}><button disabled={!e.d} aria-expanded={e.d ? on : undefined} onClick={() => setOpen(on ? null : e.id)}><Avatar p={p} size={26} /><span class="chg-t"><span>{e.by === store.pid ? 'You' : p?.name || 'Someone'}{lang === 'tr' && ':'} {first.map((i, k) => <span key={k}>{k ? (k === first.length - 1 && rest <= 0 ? ' and ' : ', ') : ''}<Item i={i} /></span>)}{rest > 0 && ` and ${plural(rest, 'other thing')}`}</span>{s && (s[0] || s[1]) && <small>{s[0] && <s>{s[0]}</s>} {s[1]}</small>}</span>{isNew && <em>New</em>}{e.old && <small>from a file</small>}<time>{new Date(e.at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</time>{e.d ? on ? <ChevronDown /> : <ChevronRight /> : <i class="gap" />}</button>{on && <Details e={e} />}</div></li>; })}</ol>}
    {more && !of && <button class="btn full" onClick={() => setN(n + 150)}>Show older changes</button>}
    <p class="meta">The last 1000 changes are kept, and the last 20 versions of every article.{store.kind === 'cloud' && !store.isHost ? ' The host can bring old versions back.' : ''}</p>
  </>;
}
export const HISTORY_TITLE = (g, of) => (of && g.codex?.[of] ? `Versions of ${g.codex[of].name}` : 'Latest changes');
/** The large version, in the middle of the screen. */
export function Changes() {
  const { store, ui } = useT(); return <Modal title={HISTORY_TITLE(store.game, ui.s.changesOf)} onClose={() => ui.set({ dlg: null, changesOf: null })} wide><List /></Modal>;
}
/** The small version at the side, next to whatever is on screen. */
export function HistoryPanel() {
  const { store, ui } = useT(); return <Box tag="section" kind="dock" class="panel dock hist" aria-label="Latest changes"><header class="phead"><span class="kind"><History />{HISTORY_TITLE(store.game, ui.s.changesOf)}</span><span class="grow" /><button class="icon ghost" title="Open it large" aria-label="Open it large" onClick={() => ui.set({ hist: false, dlg: 'changes' })}><Maximize2 /></button><button class="icon ghost" aria-label="Close" onClick={() => ui.set({ hist: false, changesOf: null })}><X /></button></header><div class="pbody"><List small /></div></Box>;
}
