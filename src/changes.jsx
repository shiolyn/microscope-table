import { useEffect, useMemo, useState } from 'preact/hooks';
import { ChevronDown, ChevronRight, RotateCcw, Info } from 'lucide-preact';
import * as M from './model.js';
import { useT, Avatar, Modal, Seg, ask, toast, plural } from './core.jsx';
import { plain, openEntry } from './rich.jsx';

const WORD = { period: 'the Period', event: 'the Event', scene: 'the Scene', entry: 'the page' };
const FIELD = { title: 'text', desc: 'description', tone: 'tone', link: 'link to the Focus', links: 'linked pages', ord: 'place', question: 'Question', setting: 'setting', text: 'story', answer: 'Answer', name: 'name', cat: 'category', group: 'group', role: 'role', aka: 'other names', traits: 'key traits', cover: 'picture', media: 'images and videos', body: 'article', with: 'connected pages', event: 'Event it belongs to', period: 'Period it belongs to', t: 'text' };
const SET = { guide: 'rule reminders', oracle: 'the Oracle', extendTwo: 'longer rounds for two', idleMin: 'quiet minutes before a session ends', soloTurns: 'turns in each Focus', legacyCap: 'Legacies to keep', mood: 'the odds of Light' };
const NOTE = { sticky: 'a note', text: 'a text', arrow: 'an arrow', pen: 'a drawing' };
const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const q = n => (n ? <b>{n}</b> : <i>untitled</i>);

function Item({ i }) {
  const w = WORD[i.t], f = list((i.f || []).map(x => FIELD[x] || x));
  if (w && i.back) return i.a === 'add' ? <>brought back {w} {q(i.n)}</> : <>went back to an older {f} of {w} {q(i.n)}</>;
  if (w) return i.a === 'add' ? <>added {w} {q(i.n)}</> : i.a === 'del' ? <>deleted {w} {q(i.n)}</> : i.a === 'end' ? <>concluded {w} {q(i.n)}</> : i.f?.join() === 'ord' ? <>moved {w} {q(i.n)}</> : <>changed the {f} of {w} {q(i.n)}</>;
  switch (i.t) {
    case 'palette': return i.a === 'add' ? <>put {q(i.n)} in the {i.x === 'no' ? 'No' : 'Yes'} column of the Palette</> : <>took {q(i.n)} off the Palette</>;
    case 'focus': return i.a === 'add' ? <>chose the Focus {q(i.n)}</> : <>changed the Focus {q(i.n)}</>;
    case 'legacy': return i.a === 'add' ? <>chose the Legacy {q(i.n)}</> : i.a === 'del' ? <>let go of the Legacy {q(i.n)}</> : <>changed the Legacy {q(i.n)}</>;
    case 'note': return <>{i.a === 'add' ? 'added' : i.a === 'del' ? 'deleted' : 'changed'} {NOTE[i.n] || 'a note'} on the canvas</>;
    case 'picture': return <>changed the big picture</>;
    case 'table': return <>finished the setup and started play</>;
    case 'settings': return <>changed a setting: {SET[i.id] || i.id}</>;
    case 'groups': return <>changed the groups of {M.CATS[i.id] || i.id}</>;
    case 'session': return i.a === 'start' ? <>started the session</> : <>ended the session</>;
    case 'player': return i.a === 'sit' ? <>sat down at the table</> : i.a === 'rename' ? <>changed their name</> : i.a === 'kick' ? <>removed {q(i.n || 'a player')} from the table</> : i.a === 'host' ? <>made {q(i.n)} the host</> : i.a === 'trust' ? <>let {q(i.n)} run sessions</> : <>no longer lets {q(i.n)} run sessions</>;
  } return <>changed something</>;
}
/** An old or new value in words. */
function show(g, f, v) {
  if (v == null || v === '') return '';
  if (f === 'tone') return v === 'dark' ? 'Dark' : 'Light'; if (f === 'cat') return M.CAT_ONE[v] || v; if (f === 'body') return plain(v).trim(); if (f === 'cover') return 'A picture';
  if (f === 'period' || f === 'event') return M.cardName(M.cardOf(g, v)); if (f === 'ord') return '';
  if (f === 'traits') return M.sorted(v, 'n').map(x => `${x.k}: ${x.v}`).join('\n'); if (f === 'media') return M.vals(v).map(x => x.name || x.url || 'Image').join(', ');
  if (f === 'links' || f === 'with') return Object.keys(v).map(k => g.codex?.[k]?.name || 'a deleted page').join(', ');
  return typeof v === 'object' ? M.sorted(v).map(x => x.name || x.text || '').filter(Boolean).join(', ') : String(v);
}
/** Long texts show only the part that differs, with a few words around it. */
export function parts(a, b) {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/); let i = 0, j = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++; while (j < A.length - i && j < B.length - i && A[A.length - 1 - j] === B[B.length - 1 - j]) j++;
  const cut = X => { const from = Math.max(0, i - 24), to = Math.min(X.length, X.length - j + 24); return [(from ? '… ' : '') + X.slice(from, i).join(''), X.slice(i, X.length - j).join(''), X.slice(X.length - j, to).join('') + (to < X.length ? ' …' : '')]; };
  return [cut(A), cut(B)];
}
const Text = ({ p, k }) => (p.join('') ? <p class="pre">{p[0]}{p[1] && <mark class={k}>{p[1]}</mark>}{p[2]}</p> : <p class="hint">Empty</p>);
function Details({ e }) {
  const { store, ui } = useT(), g = store.game, [p, set] = useState(undefined), mine = store.isHost && store.canWrite;
  useEffect(() => { let on = true; store.details(e).then(x => on && set(x)).catch(() => on && set(null)); return () => { on = false; }; }, [e.id]);
  if (p === undefined) return <p class="hint chg-b">Loading</p>; if (!p) return <p class="hint chg-b">The texts of this change are no longer kept.</p>;
  const cards = Object.keys(p).some(k => M.LOCKED.has(k.split('/')[0])), del = Object.keys(p).filter(k => p[k].o && !k.split('/')[2] && k.includes('/') && !k.startsWith('groups')), shut = cards && !store.live;
  const back = async () => {
    const pre = del.length ? null : Object.keys(p).filter(k => JSON.stringify(k.split('/').reduce((x, y) => x?.[y], g) ?? null) !== JSON.stringify(p[k].n ?? null));
    if (!(await ask({ title: del.length ? 'Bring it back?' : 'Go back to the old version?', lines: pre?.length ? ['This part was changed again later. The newer version is replaced, and stays in this list.'] : [del.length ? 'It returns to where it was.' : 'The version of now is replaced, and stays in this list.'], yes: del.length ? 'Bring it back' : 'Go back' }))) return;
    const r = await store.bringBack(p); if (r.needs.length) toast(`Bring back the ${r.needs[0] === 'period' ? 'Period' : 'Event'} it belongs to first.`); else if (r.gone.length && !r.done) toast('It was deleted later. Bring it back first, then its old version.'); else if (r.done) toast(del.length ? 'It is back.' : 'The old version is back.', ['Undo', () => store.undo()]); else if (!Object.keys(r.patch).length) toast('Nothing to do. It already looks like this.');
  };
  return <div class="chg-b">{Object.entries(p).map(([k, v]) => {
    const [root, id, f] = k.split('/');
    if (!f && v.o && typeof v.o === 'object' && root !== 'groups') { const t = { periods: ['title', 'desc'], events: ['title', 'desc'], scenes: ['question', 'setting', 'text', 'answer'], codex: ['name', 'desc', 'traits', 'body'], notes: ['t'] }[root] || ['text']; return <div class="chg-f" key={k}>{t.map(x => show(g, x, v.o[x])).filter(Boolean).map((x, i) => <p class="pre" key={i}>{x.length > 900 ? x.slice(0, 900) + '…' : x}</p>)}</div>; }
    const name = f || root, [a, b] = parts(show(g, name, v.o), show(g, name, v.n)); if (f === 'ord') return null;
    return <div class="chg-f" key={k}><h5>{({ bigPicture: 'Big picture', groups: 'Groups' })[root] || (FIELD[f] || f).replace(/^./, c => c.toUpperCase())}</h5><div class="two"><div><span class="lab">Before</span><Text p={a} k="old" /></div><div><span class="lab">After</span><Text p={b} k="new" /></div></div></div>;
  })}
    <div class="row">{mine && <button class="btn mini" disabled={shut} onClick={back}><RotateCcw />{del.length ? 'Bring it back' : 'Go back to the old version'}</button>}{e.items[0]?.t === 'entry' && g.codex?.[e.items[0].id] && <button class="btn mini" onClick={() => { ui.set({ dlg: null }); openEntry(ui, e.items[0].id); }}>Open the page</button>}{['period', 'event', 'scene'].includes(e.items[0]?.t) && M.cardOf(g, e.items[0].id) && <button class="btn mini" onClick={() => ui.set({ dlg: null, view: 'canvas', level: 'chronicle', sel: e.items[0].id, focusOn: { id: e.items[0].id, n: Date.now() } })}>Show the card</button>}{mine && shut && <small class="hint">Cards can be brought back while a session runs.</small>}</div></div>;
}
const day = t => { const d = new Date(t), n = new Date(), s = x => x.toDateString(); return s(d) === s(n) ? 'Today' : s(d) === s(new Date(n - 864e5)) ? 'Yesterday' : d.toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' }); };
const CARD = ['period', 'event', 'scene', 'palette', 'focus', 'legacy', 'note', 'picture'], WB = ['entry', 'groups'];
export function Changes() {
  const { store, ui } = useT(), g = store.game, of = ui.s.changesOf, [n, setN] = useState(of ? 1000 : 60), [l, set] = useState(undefined), [more, setMore] = useState(false), [kind, setKind] = useState('all'), [open, setOpen] = useState(null), [since] = useState(store.since);
  useEffect(() => store.watchLog(n, (x, m) => { set(x); setMore(m); }), [n, store.f]); useEffect(() => { store.fresh = 0; store.emit(); }, []);
  const rows = useMemo(() => (l || []).filter(e => (of ? e.items.some(i => i.id === of && i.t === 'entry') : kind === 'all' || e.items.some(i => (kind === 'cards' ? CARD : kind === 'world' ? WB : ['player', 'session', 'settings', 'table']).includes(i.t)))), [l, kind, of]), who = by => g.players?.[by];
  let d = '', cut = false; const page = of && g.codex?.[of]?.name;
  return <Modal title={page ? `Versions of ${page}` : 'Latest changes'} onClose={() => ui.set({ dlg: null, changesOf: null })} wide>
    {!of && <Seg label="Show" value={kind} onChange={setKind} options={[['all', 'Everything'], ['cards', 'Cards'], ['world', 'Worldbuilding'], ...(store.kind === 'cloud' ? [['table', 'Table']] : [])]} />}
    {store.noLog && <p class="note"><Info />Changes are not being recorded. The host has to paste the new database.rules.json into Firebase.</p>}
    {l === undefined ? <p class="hint chg-e">Loading</p> : l === null ? <p class="hint chg-e">The list needs a connection.</p> : !rows.length ? <p class="hint chg-e">{of ? 'No change to this page was recorded yet.' : 'Nothing here yet. Every change from now on is listed.'}</p> : <ol class="chgs">{rows.map(e => {
      const nd = day(e.at), head = nd !== d && (d = nd), isNew = since > 0 && e.at > since && e.by !== store.pid && !e.old, line = since > 0 && !cut && e.at <= since && rows[0].at > since && (cut = true), p = who(e.by), first = e.items.slice(0, 3), rest = e.items.length - 3 + (e.more || 0), s = e.items.length === 1 && e.items[0].s, on = open === e.id;
      return <li key={e.id}>{line && <p class="chg-cut"><span>You have seen everything below</span></p>}{head && <h4>{head}</h4>}<div class={'chg' + (isNew ? ' new' : '') + (on ? ' on' : '')}><button disabled={!e.d} aria-expanded={e.d ? on : undefined} onClick={() => setOpen(on ? null : e.id)}><Avatar p={p} size={26} /><span class="chg-t"><span>{e.by === store.pid ? 'You' : p?.name || 'Someone'} {first.map((i, k) => <span key={k}>{k ? (k === first.length - 1 && rest <= 0 ? ' and ' : ', ') : ''}<Item i={i} /></span>)}{rest > 0 && ` and ${plural(rest, 'other thing')}`}</span>{s && (s[0] || s[1]) && <small>{s[0] && <s>{s[0]}</s>} {s[1]}</small>}</span>{isNew && <em>New</em>}{e.old && <small>from a file</small>}<time>{new Date(e.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time>{e.d ? on ? <ChevronDown /> : <ChevronRight /> : <i class="gap" />}</button>{on && <Details e={e} />}</div></li>; })}</ol>}
    {more && !of && <button class="btn full" onClick={() => setN(n + 150)}>Show older changes</button>}
    <p class="meta">The last 1000 changes are kept, and the last 20 versions of every article.{store.kind === 'cloud' && !store.isHost ? ' The host can bring old versions back.' : ''}</p>
  </Modal>;
}
