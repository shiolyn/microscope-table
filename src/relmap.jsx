import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Plus, Minus, Maximize, X, Link2, FileText, Pencil, Shuffle, ArrowRight, ArrowLeft, ArrowLeftRight } from 'lucide-preact';
import * as M from './model.js';
import { ls } from './store.js';
import { edges, arrange, relOf, relPatch, relDrop, labels } from './graph.js';
import { useT, Modal, Field, Seg, Picks, toast, plural, picks as picksOf } from './core.jsx';
import { Pic, openEntry } from './rich.jsx';

export const KIND_NAMES = { '': 'Neutral', warm: 'Warm', cold: 'Hostile' };
const IDEAS = ['Sibling', 'Parent', 'Child', 'Married', 'In love', 'Friend', 'Ally', 'Rival', 'Enemy', 'Mentor', 'Serves', 'Member of', 'Leads', 'Lives in', 'Owns', 'Created', 'Betrayed', 'Owes a debt'];

/** Names what two pages mean to each other. Used on the map and on the page itself. */
export function RelEditor({ a, b, close }) {
  const { store } = useT(), g = store.game, old = relOf(g, a, b), [l, setL] = useState(old?.label || ''), [k, setK] = useState(old?.kind || ''), [dir, setDir] = useState(old?.one ? (old.from === a ? 'ab' : 'ba') : 'both'), A = g.codex?.[a], B = g.codex?.[b], can = store.canWrite, id = useRef('r' + M.rid(5)).current;
  if (!A || !B) return null; const locked = x => !!store.lockOf?.(x), shared = M.allCards(g).filter(c => M.entryOnCard({ ...A, id: a }, c) && M.entryOnCard({ ...B, id: b }, c));
  const save = async () => { const [x, y] = dir === 'ba' ? [b, a] : [a, b], p = relPatch(g, x, y, { label: l, kind: k, one: dir !== 'both' }, locked), busy = Object.keys(p).map(q => q.split('/')[1]).find(locked); if (busy) return toast(`Someone is editing the page of ${g.codex[busy].name}. Try again when they are done.`); if ((await store.commit(p)) !== false) close(); };
  const drop = async () => { const p = relDrop(g, a, b), busy = Object.keys(p).map(q => q.split('/')[1]).find(locked); if (busy) return toast(`Someone is editing the page of ${g.codex[busy].name}. Try again when they are done.`); if ((await store.commit(p)) !== false) { toast('Connection removed.', ['Undo', () => store.undo()]); close(); } };
  const D = dir === 'ab' ? ArrowRight : dir === 'ba' ? ArrowLeft : ArrowLeftRight;
  return <Modal title={old ? 'Relationship' : 'New relationship'} onClose={close} small><div class={'relpair k-' + (k || 'none')}><span><Pic e={A} size={52} /><b>{A.name}</b></span><span class="relmid"><D /><small>{l.trim() || ' '}</small></span><span><Pic e={B} size={52} /><b>{B.name}</b></span></div>
    {can ? <><Field label="What are they to each other?" hint="Optional. A few words, such as sibling, rival or owes a debt."><input value={l} autofocus maxLength={60} list={id} onInput={e => setL(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && save()} /></Field><datalist id={id}>{[...new Set([...labels(g), ...IDEAS])].map(x => <option value={x} key={x} />)}</datalist>
      <div class="field"><span class="lab">Feeling</span><Seg label="Feeling" value={k} onChange={setK} options={Object.entries(KIND_NAMES).map(([x, n]) => [x, n, <i class={'reldot k-' + (x || 'none')} />])} /></div>
      <div class="field"><span class="lab">Direction</span><Seg label="Direction" value={dir} onChange={setDir} options={[['both', 'Both ways'], ['ab', `From ${A.name}`], ['ba', `From ${B.name}`]]} /></div></> : l && <p>{l}</p>}
    {shared.length > 0 && <p class="hint">They share {plural(shared.length, 'card')}: {shared.slice(0, 4).map(M.cardName).join(', ')}{shared.length > 4 && ' …'}</p>}
    <div class="row end">{can && old && <button class="btn danger" onClick={drop}>Disconnect</button>}<span class="grow" /><button class="btn" onClick={close}>{can ? 'Cancel' : 'Close'}</button>{can && <button class="btn primary" onClick={save}>{old ? 'Save' : 'Connect'}</button>}</div></Modal>;
}

const R = 27; // half the size of a picture on the map
/** The curve between two pages, its middle and the direction it arrives in. */
function wire(p, q) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, b = Math.min(34, d * 0.09), cx = (p.x + q.x) / 2 - uy * b, cy = (p.y + q.y) / 2 + ux * b, e = (f, c) => { const a = Math.atan2(c.y - f.y, c.x - f.x); return { x: f.x + Math.cos(a) * (R + 6), y: f.y + Math.sin(a) * (R + 6) }; }, s = e(p, { x: cx, y: cy }), t = e(q, { x: cx, y: cy }); return { d: `M${s.x.toFixed(1)} ${s.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)}`, on: f => ({ x: (1 - f) ** 2 * s.x + 2 * f * (1 - f) * cx + f * f * t.x, y: (1 - f) ** 2 * s.y + 2 * f * (1 - f) * cy + f * f * t.y }), t, a: Math.atan2(t.y - cy, t.x - cx) }; }

/** A place for every label on its own line, away from the other labels and from the pages. */
function tags(es, P, ids) {
  const o = {}, taken = ids.filter(i => P[i]).flatMap(i => [[P[i].x, P[i].y, 32, 32], [P[i].x, P[i].y + 43, 52, 11]]);
  for (const e of es) if (e.rel?.label && P[e.a] && P[e.b]) {
    const w = wire(P[e.a], P[e.b]), half = Math.min(75, e.rel.label.length * 3.6 + 12); let best = null;
    for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73]) { const p = w.on(f), hit = taken.reduce((n, [x, y, a, b]) => n + Math.max(0, half + a - Math.abs(p.x - x)) * Math.max(0, 13 + b - Math.abs(p.y - y)), 0); if (!best || hit < best.hit) best = { ...p, hit }; if (!hit) break; }
    taken.push([best.x, best.y, half, 13]); o[e.a + e.b] = best;
  }
  return o;
}
export function RelMap({ cat, q }) {
  const { store, ui } = useT(), g = store.game, S = ui.s, key = 'rel:' + store.id, can = store.canWrite, pk = picksOf(store, ui);
  const [auto, setAutoS] = useState(ls.get('relauto', true)), [lone, setLoneS] = useState(ls.get('rellone', true)), [saved, setSaved] = useState(() => ls.get(key, {})), [edit, setEdit] = useState(null), [from, setFrom] = useState(null), [rub, setRub] = useState(null), [moving, setMoving] = useState(null), sel = g.codex?.[S.relSel] ? S.relSel : null, pick = id => ui.set({ relSel: id });
  const setAuto = v => { setAutoS(v); ls.set('relauto', v); }, setLone = v => { setLoneS(v); ls.set('rellone', v); };
  const all = useMemo(() => edges(g), [g]), codex = g.codex || {}, inCat = id => cat === 'all' || codex[id]?.cat === cat, qq = M.fold(q.trim());
  const es = all.filter(e => (e.rel || auto) && inCat(e.a) && inCat(e.b)), tied = new Set(es.flatMap(e => [e.a, e.b])), every = Object.keys(codex).filter(inCat), ids = every.filter(i => lone || tied.has(i)), sig = ids.slice().sort().join() + '#' + es.map(e => e.a + e.b + (e.rel ? 1 : 0)).sort().join();
  const placed = useRef({}), P0 = useMemo(() => { const have = { ...saved }; for (const i in placed.current) if (!have[i] && !placed.current[i].loose) have[i] = [placed.current[i].x, placed.current[i].y]; const P = arrange(ids, es, have); placed.current = { ...placed.current, ...P }; return P; }, [sig, saved]);
  const P = moving ? { ...P0, [moving.id]: moving } : P0;
  const TG = useMemo(() => tags(es, P, ids), [P, sig, g]);
  const box = useRef(), world = useRef(), cam = useRef(null), pts = useRef(new Map()), drag = useRef(null), [k, setK] = useState(1);
  const paint = () => { const c = cam.current; if (c && world.current) world.current.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.k})`; };
  const auto2 = useRef(true); // the picture follows new pages until the player moves it
  const fit = () => { auto2.current = true; const el = box.current, l = ids.map(i => P0[i]).filter(Boolean); if (!el) return; const W = el.clientWidth, H = el.clientHeight; if (!l.length) { cam.current = { x: W / 2, y: H / 2, k: 1 }; return paint(); } const x0 = Math.min(...l.map(p => p.x)) - 75, x1 = Math.max(...l.map(p => p.x)) + 75, y0 = Math.min(...l.map(p => p.y)) - 50, y1 = Math.max(...l.map(p => p.y)) + 75, z = Math.max(0.3, Math.min(1.15, W / (x1 - x0), H / (y1 - y0))); cam.current = { k: z, x: W / 2 - ((x0 + x1) / 2) * z, y: H / 2 - ((y0 + y1) / 2) * z }; setK(z); paint(); };
  useLayoutEffect(() => { if (!cam.current) { fit(); if (sel && P0[sel]) { const c = cam.current; c.x = box.current.clientWidth / 2 - P0[sel].x * c.k; c.y = box.current.clientHeight / 2 - P0[sel].y * c.k; } } paint(); });
  useEffect(() => { fit(); }, [cat, lone, auto]); useEffect(() => { if (auto2.current && !drag.current) fit(); }, [sig]);
  const at = e => { const b = box.current.getBoundingClientRect(), c = cam.current, sx = e.clientX - b.left, sy = e.clientY - b.top; return { sx, sy, x: (sx - c.x) / c.k, y: (sy - c.y) / c.k }; };
  const zoomAt = (z, px, py) => { auto2.current = false; const c = cam.current; z = Math.max(0.25, Math.min(2.2, z)); c.x = px - (px - c.x) * (z / c.k); c.y = py - (py - c.y) * (z / c.k); c.k = z; setK(z); paint(); }, zoomBy = f => zoomAt(cam.current.k * f, box.current.clientWidth / 2, box.current.clientHeight / 2);
  useEffect(() => { const el = box.current, w = e => { if (e.target.closest('[data-ui]')) return; e.preventDefault(); const p = at(e); if (e.ctrlKey || e.metaKey || (e.deltaX === 0 && Math.abs(e.deltaY) >= 80) || e.deltaMode === 1) zoomAt(cam.current.k * (e.ctrlKey && Math.abs(e.deltaY) < 80 ? Math.exp(-e.deltaY * 0.01) : e.deltaY < 0 ? 1.12 : 1 / 1.12), p.sx, p.sy); else { auto2.current = false; cam.current.x -= e.deltaX; cam.current.y -= e.deltaY; paint(); } }; el.addEventListener('wheel', w, { passive: false }); return () => el.removeEventListener('wheel', w); }, []);
  const join = (a, b) => { setFrom(null); setRub(null); if (a && b && a !== b) setEdit([a, b]); }, under = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-node]')?.dataset.node;
  const down = e => {
    if (e.target.closest('[data-ui]')) return; const p = at(e); pts.current.set(e.pointerId, p);
    if (pts.current.size === 2) { const [a, b] = [...pts.current.values()]; drag.current = { m: 'pinch', d: Math.hypot(a.sx - b.sx, a.sy - b.sy), k: cam.current.k, cx: (a.sx + b.sx) / 2, cy: (a.sy + b.sy) / 2 }; setMoving(null); setRub(null); return; }
    const grip = e.target.closest('[data-grip]'), n = e.target.closest('[data-node]')?.dataset.node; if (e.target.closest('[data-edge]')) return;
    drag.current = grip ? { m: 'link', id: n, p } : n ? { m: 'node', id: n, p } : { m: 'pan', p, x: cam.current.x, y: cam.current.y }; if (e.pointerType !== 'touch' || grip || n) box.current.setPointerCapture?.(e.pointerId);
  };
  const move = e => {
    const p = at(e); if (pts.current.has(e.pointerId)) pts.current.set(e.pointerId, p); const d = drag.current; if (!d) return;
    if (d.m === 'pinch' && pts.current.size >= 2) { const [a, b] = [...pts.current.values()], cx = (a.sx + b.sx) / 2, cy = (a.sy + b.sy) / 2; cam.current.x += cx - d.cx; cam.current.y += cy - d.cy; d.cx = cx; d.cy = cy; zoomAt((d.k * Math.hypot(a.sx - b.sx, a.sy - b.sy)) / d.d, cx, cy); return; }
    if (!d.p) return; if (!d.go && Math.hypot(p.sx - d.p.sx, p.sy - d.p.sy) < 5) return; d.go = true;
    if (d.m === 'pan') { auto2.current = false; cam.current.x = d.x + p.sx - d.p.sx; cam.current.y = d.y + p.sy - d.p.sy; paint(); }
    if (d.m === 'node') setMoving({ id: d.id, x: P0[d.id].x + p.x - d.p.x, y: P0[d.id].y + p.y - d.p.y });
    if (d.m === 'link') setRub({ id: d.id, x: p.x, y: p.y, on: under(e) });
  };
  const up = e => {
    pts.current.delete(e.pointerId); const d = drag.current; if (d?.m === 'pinch') { if (!pts.current.size) drag.current = null; return; } drag.current = null; if (!d) return;
    if (d.m === 'node') { if (d.go && moving) { const all = {}; ids.forEach(i => { const p = i === d.id ? moving : P0[i]; if (p && (!p.loose || i === d.id)) all[i] = [Math.round(p.x), Math.round(p.y)]; }); const s = { ...saved, ...all }; for (const i in s) if (!codex[i]) delete s[i]; setSaved(s); ls.set(key, s); } else if (!d.go) { if (from && from !== d.id) join(from, d.id); else pick(sel === d.id ? null : d.id); } setMoving(null); }
    if (d.m === 'link') { const t = d.go ? under(e) : null; if (d.go) join(d.id, t); else setFrom(d.id); setRub(null); }
    if (d.m === 'pan' && !d.go) { setFrom(null); pick(null); }
  };
  useEffect(() => { const f = e => { if (e.key === 'Escape' && !document.querySelector('.scrim:not(.bye)')) { setFrom(null); setRub(null); pick(null); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const near = sel && new Set(es.filter(e => e.a === sel || e.b === sel).flatMap(e => [e.a, e.b])), dim = id => (qq && !M.fold([codex[id].name, codex[id].aka, codex[id].role].join(' ')).includes(qq)) || (!from && !rub && sel && id !== sel && !near.has(id));
  const E = sel && { ...codex[sel], id: sel }, mine = sel ? all.filter(e => (e.a === sel || e.b === sel) && (e.rel || auto)).map(e => ({ ...e, o: e.a === sel ? e.b : e.a })).sort((a, b) => !!b.rel - !!a.rel || b.cards - a.cards || codex[a.o].name.localeCompare(codex[b.o].name)) : [], none = every.length - every.filter(i => tied.has(i)).length;
  return <><div class={'relmap' + (from || rub ? ' linking' : '')} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
    <div class="relworld" ref={world}><svg class="relwires" width="1" height="1" aria-hidden="true">{es.map(e => { const p = P[e.a], q0 = P[e.b]; if (!p || !q0) return null; const w = wire(p, q0), off = (sel && e.a !== sel && e.b !== sel) || dim(e.a) || dim(e.b); return <g key={e.a + e.b} class={'rw k-' + (e.rel ? e.rel.kind || 'none' : 'auto') + (off ? ' dim' : '')} data-edge onClick={() => setEdit([e.a, e.b])}><path class="hit" d={w.d} /><path class="ln" d={w.d} />{e.rel?.one && <path class="ln tip" d={`M${w.t.x - 10 * Math.cos(w.a + 0.45)} ${w.t.y - 10 * Math.sin(w.a + 0.45)}L${w.t.x} ${w.t.y}L${w.t.x - 10 * Math.cos(w.a - 0.45)} ${w.t.y - 10 * Math.sin(w.a - 0.45)}`} />}</g>; })}{rub && P[rub.id] && <path class="rub" d={`M${P[rub.id].x} ${P[rub.id].y}L${rub.x} ${rub.y}`} />}</svg>
      {es.map(e => { const m = TG[e.a + e.b]; if (!m) return null; const off = (sel && e.a !== sel && e.b !== sel) || dim(e.a) || dim(e.b); return <button key={e.a + e.b} data-edge data-ui class={'rellab k-' + (e.rel.kind || 'none') + (off ? ' dim' : '')} style={{ left: m.x, top: m.y }} onClick={() => setEdit([e.a, e.b])}>{e.rel.label}</button>; })}
      {ids.map(i => { const p = P[i], x = codex[i]; return p && <div key={i} data-node={i} class={'relnode' + (i === sel ? ' sel' : '') + (dim(i) ? ' dim' : '') + (from === i ? ' from' : '') + (rub?.on === i && rub.id !== i ? ' over' : '')} style={{ left: p.x, top: p.y }}><button class="relpic" aria-label={x.name} aria-pressed={i === sel} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); from && from !== i ? join(from, i) : pick(i === sel ? null : i); } }}><Pic e={x} size={R * 2} /></button><Picks l={pk[i]} />{can && <button class="relgrip" data-grip tabIndex={-1} title="Drag to another page to connect them" aria-label={`Connect ${x.name}`}><Plus /></button>}<b>{x.name}</b></div>; })}</div>
    {!every.length ? <p class="empty relempty">Nothing here yet. Add some pages first.</p> : from ? <p class="reltip panel" data-ui>Now choose who {codex[from]?.name} is connected with.<button class="btn mini" onClick={() => setFrom(null)}>Cancel</button></p> : null}
    <div class="relopts" data-ui><label class="check"><input type="checkbox" checked={auto} onChange={e => setAuto(e.currentTarget.checked)} />Links from cards and texts</label>{(none > 0 || !lone) && <label class="check"><input type="checkbox" checked={lone} onChange={e => setLone(e.currentTarget.checked)} />Pages without a connection{none > 0 && ` (${none})`}</label>}</div>
    <div class="panel relzoom" data-ui><button class="icon ghost" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.2)}><Minus /></button><span>{Math.round(k * 100)}%</span><button class="icon ghost" aria-label="Zoom in" onClick={() => zoomBy(1.2)}><Plus /></button><button class="icon ghost" title="Show everything" aria-label="Show everything" onClick={fit}><Maximize /></button><button class="icon ghost" title="Arrange again" aria-label="Arrange again" onClick={() => { const old = saved; setSaved({}); ls.set(key, null); placed.current = {}; cam.current = null; toast('Arranged again.', ['Undo', () => { setSaved(old); ls.set(key, old); cam.current = null; }]); }}><Shuffle /></button></div>
    {E && !from && <aside class="panel relcard" data-ui><header><Pic e={E} size={42} /><span><b class="serif">{E.name}</b><small>{E.role || M.CAT_ONE[E.cat]}</small></span><button class="icon ghost" aria-label="Close" onClick={() => pick(null)}><X /></button></header>{E.desc && <p class="reldesc">{E.desc}</p>}
      <div class="row"><button class="btn mini" onClick={() => openEntry(ui, sel)}><FileText />Open the page</button>{can && every.length > 1 && <button class="btn mini" onClick={() => setFrom(sel)}><Link2 />Connect</button>}</div>
      {mine.length ? <ul>{mine.map(e => <li key={e.o}><button class="reln" onClick={() => pick(e.o)}><Pic e={codex[e.o]} size={26} /><span><b>{codex[e.o].name}</b><small class={'k-' + (e.rel ? e.rel.kind || 'none' : 'auto')}>{e.rel ? e.rel.label || KIND_NAMES[e.rel.kind] : e.cards ? `shares ${plural(e.cards, 'card')}` : 'named in a text'}</small></span></button><button class="icon ghost" title={e.rel ? 'Change' : 'Say what they are to each other'} aria-label={`Relationship with ${codex[e.o].name}`} onClick={() => setEdit([sel, e.o])}><Pencil /></button></li>)}</ul> : <p class="hint">No connection yet.</p>}</aside>}
  </div>{edit && <RelEditor a={edit[0]} b={edit[1]} close={() => setEdit(null)} />}</>;
}
