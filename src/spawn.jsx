// A new game grows out of an old one: one Period becomes the start and the end of its own history, or two neighbours do.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, GripVertical, Sprout, X } from 'lucide-preact';
import * as M from './model.js';
import { loc } from './i18n.js';
import { explain, firebaseReady, ls } from './store.js';
import { useT, Modal, Field, Text, Seg, Tone, toast, plural } from './core.jsx';
import { openSpawn } from './transfer.js';

export function SpawnLink({ id }) {
  const { ui } = useT(); return <button class="btn mini spawnbtn" onClick={() => ui.set({ dlg: 'spawn', spawn: id })}><Sprout />New game from this Period</button>;
}
export function Spawn() {
  const { store, ui } = useT(), g = store.game, id = ui.s.spawn, close = () => ui.set({ dlg: null }), ps = M.periodsOf(g), at = ps.findIndex(p => p.id === id), ready = firebaseReady();
  const [two, setTwo] = useState(false), [back, setBack] = useState(at === ps.length - 1), [put, setPut] = useState({}), [heads, setHeads] = useState({}), [pal, setPal] = useState(true), [pages, setPages] = useState(true), [shared, setShared] = useState(ready && !M.isSolo(g)), [name, setName] = useState(g.players?.[store.pid]?.name || ls.get('name', '')), [asked] = useState(!name), [busy, setBusy] = useState(false), [drag, setDrag] = useState(null), box = useRef(), focus = useRef();
  useLayoutEffect(() => { if (!focus.current) return; box.current?.querySelector(`[data-row="${focus.current}"]`)?.focus(); focus.current = null; });
  if (at < 0) return null;
  const from = !two ? [ps[at]] : back ? [ps[at - 1], ps[at]] : [ps[at], ps[at + 1]], evs = from.flatMap(p => M.eventsOf(g, p.id)), half = Math.ceil(evs.length / 2);
  const mode = m => { setTwo(m); setPut({}); setHeads({}); }, side = (e, i) => put[e.id] || (two ? (e.period === from[0].id ? 'start' : 'end') : i < half ? 'start' : 'end'), inn = k => evs.filter((e, i) => side(e, i) === k);
  const head = k => { const p = two ? from[k === 'start' ? 0 : 1] : { title: '', desc: '', tone: k === 'start' ? 'light' : 'dark' }; return { title: p.title || '', desc: p.desc || '', tone: p.tone, why: p.why, by: two ? p.by : null, ...heads[k] }; }, setHead = (k, x) => setHeads(h => ({ ...h, [k]: { ...h[k], ...x } }));
  const ends = Object.fromEntries(['start', 'end'].map(k => [k, { ...head(k), events: inn(k).map(e => e.id) }])), src = from.map(p => p.id), n = M.vals(g.codex).length ? M.spawnPages(g, ends, src).length : 0;
  const move = (e, k, key) => { if (key) focus.current = e; setPut(p => ({ ...p, [e]: k })); };
  // a row can be carried to one of the three places
  const zone = e => [...box.current.querySelectorAll('[data-zone]')].find(z => { const b = z.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; })?.dataset.zone;
  const grab = (x, was) => e => {
    if (e.button || e.target.closest('button') || (e.pointerType !== 'mouse' && !e.target.closest('.grip'))) return; e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, sx = e.clientX, sy = e.clientY; let on = false, to = was;
    const mv = v => { if (!on && Math.hypot(v.clientX - sx, v.clientY - sy) < 5) return; on = true; to = zone(v) || was; const b = box.current.getBoundingClientRect(); setDrag({ id: x.id, to, left: v.clientX - dx - b.left, top: v.clientY - dy - b.top, width: r.width }); };
    const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setDrag(null); if (on && v.type === 'pointerup' && to !== was) move(x.id, to); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  const face = x => { const s = M.scenesOf(g, x.id).length; return <><Tone t={x.tone} /><span class="t">{x.title || 'Untitled'}{s > 0 && <small>{plural(s, 'Scene')}</small>}</span></>; };
  const row = (x, k) => <li key={x.id} data-row={x.id} tabIndex={0} class={drag?.id === x.id ? 'gone' : ''} onPointerDown={grab(x, k)}>{face(x)}<span class="sact">
    {k !== 'start' && <button class="icon ghost" title="Put it in the first Period" aria-label="Put it in the first Period" onClick={() => move(x.id, 'start', true)}><ArrowLeft /></button>}{k !== 'end' && <button class="icon ghost" title="Put it in the last Period" aria-label="Put it in the last Period" onClick={() => move(x.id, 'end', true)}><ArrowRight /></button>}{k !== 'out' && <button class="icon ghost" title="Leave it out" aria-label="Leave it out" onClick={() => move(x.id, 'out', true)}><X /></button>}</span><i class="grip"><GripVertical /></i></li>;
  const col = k => { const h = ends[k], l = inn(k); return <div class={'spcol' + (drag?.to === k ? ' over' : '')} data-zone={k}><div class={'sphead ' + h.tone}><div><button class="toneb" title={h.tone === 'dark' ? 'Make it Light' : 'Make it Dark'} aria-label={h.tone === 'dark' ? 'Make it Light' : 'Make it Dark'} onClick={() => setHead(k, { tone: h.tone === 'dark' ? 'light' : 'dark', why: null })}><Tone t={h.tone} /></button><small>{k === 'start' ? 'First Period of the new game' : 'Last Period of the new game'}</small>
    <textarea rows={2} class="serif" value={h.title} maxLength={200} aria-label={k === 'start' ? 'First Period of the new game' : 'Last Period of the new game'} placeholder={k === 'start' ? 'How did this age begin?' : 'How did this age end?'} onInput={e => setHead(k, { title: e.currentTarget.value.replace(/\n/g, ' ') })} /><span class="be">{loc(k)}</span></div></div>
    <ul>{l.map(x => row(x, k))}{!l.length && <li class="none">No Events here</li>}</ul></div>; };
  const go = async () => {
    setBusy(true); const nm = name.trim(); if (asked && nm) ls.set('name', nm);
    const old = from.map(p => `${p.title || 'Untitled'}${p.desc && !two ? '\n' + p.desc : ''}`).join('\n'), book = [`This game grew out of "${M.nameOf(g) || 'Untitled history'}".`, old].join('\n');
    try { location.hash = await openSpawn(store, { ends, from: src, palette: pal, pages, me: store.pid, name: from.length === 1 ? from[0].title : '', book }, { shared, name: nm }); } catch (e) { toast(explain(e)); setBusy(false); }
  };
  const out = inn('out'), lift = drag && evs.find(e => e.id === drag.id);
  return <Modal title="New game from this Period" onClose={close} wide><div class="spawn" ref={box} autofocus tabIndex={-1}>
    <div class="spsrc"><p><span>The new history grows out of <b>{from.map(p => `Period ${ps.indexOf(p) + 1}, ${p.title || 'Untitled'}`).join(' + ')}</b></span>{two && at > 0 && at < ps.length - 1 && <button class="link" onClick={() => { setBack(!back); setPut({}); setHeads({}); }}>{back ? 'Take the next one instead' : 'Take the one before instead'}</button>}</p>
      <Seg small label="What becomes the new history" value={two ? 'b' : 'a'} onChange={v => mode(v === 'b')} options={[['a', 'Only this Period'], ['b', 'With its neighbour']]} /></div>
    <div class="spcols">{col('start')}<i class="sparr" aria-hidden="true" />{col('end')}</div>
    <div class={'spout' + (drag?.to === 'out' ? ' over' : '')} data-zone="out"><span>Leave out of the new game:</span>{out.length ? <ul>{out.map(x => row(x, 'out'))}</ul> : <small>Nothing</small>}</div>
    <div class="spopt"><label class="check"><input type="checkbox" checked={pal && M.has(g.palette)} disabled={!M.has(g.palette)} onChange={e => setPal(e.currentTarget.checked)} />Bring the Palette</label><label class="check"><input type="checkbox" checked={pages && n > 0} disabled={!n} onChange={e => setPages(e.currentTarget.checked)} /><span>Bring the Worldbuilding pages these cards name{n > 0 && ` (${n})`}</span></label></div>
    {ready && <div class="spopt"><div class="field"><span class="lab">Open it</span><Seg small label="Open it" value={shared ? 's' : 'a'} onChange={v => setShared(v === 's')} options={[['a', 'Alone'], ['s', 'As a new shared table']]} /></div>{asked && <Field label="Your name"><Text value={name} maxLength={24} onInput={setName} /></Field>}</div>}
    <div class="row end"><p class="hint grow"><b>The old game does not change.</b> {shared ? 'Your friends join with the new invitation. You go through the setup together, and everything here can still change there.' : 'The setup comes next, and everything here can still change there.'}</p><button class="btn" onClick={close}>Cancel</button><button class="btn primary" disabled={busy || (shared && !name.trim())} onClick={go}><Sprout />{busy ? 'Opening' : 'Open the new game'}</button></div>
    {lift && <div class="splift" style={{ left: drag.left, top: drag.top, width: drag.width }}>{face(lift)}</div>}
  </div></Modal>;
}
