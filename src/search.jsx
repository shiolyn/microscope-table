import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Search as Lens, StickyNote, MessageCircle, NotebookPen, Star, Crown, Palette, Lock } from 'lucide-preact';
import * as M from './model.js';
import { docs, find, snippet } from './find.js';
import { useT, Tone, Modal, KIND } from './core.jsx';
import { Pic, openEntry } from './rich.jsx';

const GROUPS = [['entry', 'Worldbuilding'], ['period', 'Periods'], ['event', 'Events'], ['scene', 'Scenes'], ['line', 'Lines in Scenes'], ['note', 'Notes on the canvas'], ['other', 'Focus, Legacies and Palette'], ['chat', 'Chat']];
const FIELD = { desc: 'Description', answer: 'Answer', setting: 'Setting', text: 'What happens', fact: 'Established fact', char: 'Character', thought: 'Thought', link: 'Link to the Focus', aka: 'Also known as', role: 'What it is', group: 'Group', trait: 'Key trait', body: 'Article', media: 'Image or video' };
const groupOf = k => (['focus', 'legacy', 'palette'].includes(k) ? 'other' : k === 'book' ? 'note' : k);
export const SHOW = 6;

/** Finds anything in this history and goes there. */
export function SearchDlg() {
  const { store, ui } = useT(), g = store.game, [q, setQ] = useState(ui.s.query || ''), [at, setAt] = useState(0), [all, setAll] = useState({}), box = useRef(), close = () => ui.set({ dlg: null, query: q });
  const list = useMemo(() => docs(g, store.kind === 'cloud' ? store.mine : {}), [g, store.mine]), hits = useMemo(() => find(list, q), [list, q]);
  const groups = GROUPS.map(([k, l]) => { const xs = hits.filter(h => groupOf(h.kind) === k); return { k, l, n: xs.length, xs: all[k] ? xs.slice(0, 200) : xs.slice(0, SHOW), top: xs[0]?.score || 0 }; }).filter(x => x.n).sort((a, b) => (b.top >= 8) - (a.top >= 8)); // a thing with that very name comes before texts that only mention it
  const flat = groups.flatMap(x => x.xs), i = Math.min(at, flat.length - 1);
  useEffect(() => { setAt(0); setAll({}); }, [q]);
  useEffect(() => { box.current?.querySelector('.hit.on')?.scrollIntoView({ block: 'nearest' }); }, [i]);
  const go = h => {
    const n = Date.now(), base = { dlg: null, query: q, hist: false, media: false }, canvas = { ...base, view: 'canvas', level: 'chronicle', stageId: null };
    if (h.kind === 'entry') { ui.set(base); openEntry(ui, h.id); }
    else if (KIND[h.kind]) ui.set({ ...(ui.s.view === 'timeline' ? { ...base } : canvas), sel: h.id, focusOn: { id: h.id, n } });
    else if (h.kind === 'line') ui.set({ ...base, view: 'canvas', level: 'stage', stageId: h.scene, sel: null, lineOn: { id: h.id, note: h.note, n } });
    else if (h.kind === 'note') ui.set({ ...canvas, sel: null, focusOn: { id: h.id, n, note: true } });
    else if (h.kind === 'book') ui.set({ ...base, book: true });
    else if (h.kind === 'chat') ui.set({ ...base, chat: true, lastSeenChat: n });
    else ui.set({ ...base, left: true, ...(h.kind === 'palette' ? {} : { view: 'canvas', level: 'chronicle', stageId: null, trace: (h.kind === 'focus' ? 'f:' : 'l:') + h.id }) });
  };
  const key = e => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(flat.length - 1, i + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, i - 1)); } if (e.key === 'Enter' && flat[i]) { e.preventDefault(); go(flat[i]); } };
  const icon = h => (h.kind === 'entry' ? <Pic e={{ ...g.codex[h.id] }} size={30} /> : KIND[h.kind] ? <Tone t={h.tone} /> : h.kind === 'note' ? h.own ? <Lock /> : <StickyNote /> : h.kind === 'book' ? <NotebookPen /> : h.kind === 'chat' ? <MessageCircle /> : h.kind === 'focus' ? <Star /> : h.kind === 'legacy' ? <Crown /> : h.kind === 'palette' ? <Palette /> : <i class="ql" />);
  const Mark = ({ t, n }) => snippet(t, M.fold(q).split(/\s+/).filter(Boolean), n).map(([x, on], k) => (on ? <mark key={k}>{x}</mark> : x));
  const sub = h => h.kind === 'entry' ? M.CAT_ONE[h.cat] : h.kind === 'palette' ? (h.side === 'no' ? 'No, banned' : 'Yes, allowed') : h.kind === 'focus' ? 'Focus' : h.kind === 'legacy' ? 'Legacy' : null;
  let row = -1;
  return <Modal title="Search" onClose={close} wide><label class="search big"><Lens /><input type="search" value={q} autofocus placeholder="A name, a word, part of a sentence" aria-label="Search" onInput={e => setQ(e.currentTarget.value)} onKeyDown={key} ref={e => { if (e && !e.dataset.f) { e.dataset.f = 1; setTimeout(() => e.select(), 0); } }} /></label>
    <div class="hits" ref={box}>{!q.trim() ? <p class="hint">Looks through the cards, everything said in Scenes, notes, worldbuilding pages and their articles. Your private notes are included, and only you see them.</p> : !groups.length ? <p class="empty">Nothing found for "{q.trim()}".</p> : groups.map(x => <section key={x.k}><h4>{x.l}<small>{x.n}</small></h4>{x.xs.map(h => { row++; const me = row, on = me === i, [f, t] = h.parts[h.hit]; return <button key={h.kind + h.id} class={'hit' + (on ? ' on' : '')} onMouseMove={() => on || setAt(me)} onClick={() => go(h)}><span class="hi">{icon(h)}</span><span class="ht">{h.kind === 'line' || h.kind === 'chat' || h.kind === 'note' || h.kind === 'book' ? <><b>{h.own ? 'Only you' : h.who || 'Someone'}{h.up && <small>{h.up}</small>}</b><span><Mark t={t} n={150} /></span></> : <><b><Mark t={h.name || 'Untitled'} n={110} />{(sub(h) || h.up) && <small>{sub(h) || h.up}</small>}</b>{h.hit > 0 && <span><em>{FIELD[f]}</em> <Mark t={t} n={140} /></span>}</>}</span></button>; })}{x.n > x.xs.length && !all[x.k] && <button class="link more" onClick={() => setAll({ ...all, [x.k]: true })}>Show all {x.n}</button>}</section>)}</div>
  </Modal>;
}
