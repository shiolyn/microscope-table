import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Plus, Minus, ExternalLink, Clapperboard, Pencil, Crosshair, Expand, Shrink } from 'lucide-preact';
import * as M from './model.js';
import { useT, Tone, Seg, liveMap, ghosts, picks, KIND, tracer } from './core.jsx';
import { ls } from './store.js';
import { openForm } from './forms.jsx';
import { Box, calm } from './motion.jsx';
import { PeriodCard, EventCard, SceneCard, Ghost } from './canvas.jsx';

/** One column per Scene (or per Event without Scenes); Events and Periods stretch over what they contain. */
function grid(g, gh) {
  const P = [], E = [], S = []; let col = 1;
  const ins = (list, q, tag) => { const i = q.after ? list.findIndex(x => x.id === q.after) : -1; list.splice(i + 1, 0, { id: tag, ghost: q }); };
  const ps = M.periodsOf(g).slice(); gh.filter(q => q.kind === 'period').forEach((q, i) => ins(ps, q, 'gp' + i));
  for (const p of ps) {
    const c0 = col; if (p.ghost) { P.push({ c: p, a: col, b: ++col }); continue; }
    const es = M.eventsOf(g, p.id); gh.filter(q => q.kind === 'event' && q.period === p.id).forEach((q, i) => ins(es, q, 'ge' + p.id + i));
    for (const e of es) {
      const e0 = col; if (e.ghost) { E.push({ c: e, a: col, b: ++col }); continue; }
      const ss = M.scenesOf(g, e.id); gh.filter(q => q.kind === 'scene' && q.event === e.id).forEach((q, i) => ins(ss, q, 'gs' + e.id + i));
      for (const s of ss) S.push({ c: s, a: col, b: ++col }); if (col === e0) col++;
      E.push({ c: e, a: e0, b: col });
    }
    if (col === c0) col++;
    P.push({ c: p, a: c0, b: col });
  }
  return { P, E, S, n: col - 1 };
}
const COL = 188, LAB = 34; // the width of one column at 100 %, and of the names of the rows
export function Timeline() {
  const t = useT(), { store, ui } = t, g = store.game, sel = ui.s.sel, gh = ghosts(store), live = liveMap(store), pk = picks(store, ui), box = useRef(), bed = useRef();
  const T = useMemo(() => grid(g, gh), [g, JSON.stringify(gh.map(q => [q.kind, q.period, q.event, q.after, q.p?.id]))]);
  // The three rows always share the height. Zooming only makes the columns wider or narrower. `all` squeezes the whole history into the window.
  const [k, setK] = useState(Math.max(0.5, Math.min(2.6, ls.get('tz', innerWidth < 760 ? 0.8 : 1)))), [all, setAll] = useState(false), [[room, tall], setRoom] = useState([0, 0]), back = useRef(0), hold = useRef(null);
  const tight = Math.min(COL * k, (room - LAB - 34) / Math.max(1, T.n)), cw = all && room ? Math.max(2, tight) : COL * k;
  useLayoutEffect(() => { const f = () => setRoom([box.current?.clientWidth || 0, box.current?.clientHeight || 0]); f(); const o = new ResizeObserver(f); o.observe(box.current); return () => o.disconnect(); }, []);
  const zoom = (f, at) => { const b = box.current, w = b.clientWidth, x = at ?? w / 2, from = all ? tight / COL : k, v = Math.max(0.5, Math.min(2.6, from * f)); hold.current = { x, r: (b.scrollLeft + x - LAB - 18) / (T.n * cw) }; setAll(false); setK(v); ls.set('tz', v); };
  useLayoutEffect(() => { const h = hold.current, b = box.current; hold.current = null; if (h) b.scrollLeft = h.r * T.n * cw + LAB + 18 - h.x; }, [cw]);
  const whole = () => {
    const b = box.current, on = !all; if (on) back.current = b.scrollLeft; setAll(on); if (calm()) { if (!on) requestAnimationFrame(() => (b.scrollLeft = back.current)); return; }
    const d = bed.current, t0 = performance.now(), to = on ? 0 : back.current; d.classList.add('glide'); // the columns shrink or grow in one movement, and the view goes along
    const run = now => { const f = Math.min(1, (now - t0) / 460); if (!on) b.scrollLeft = to * (1 - (1 - f) ** 3); if (f < 1) requestAnimationFrame(run); else d.classList.remove('glide'); }; requestAnimationFrame(run);
  };
  const lens = useRef(); lens.current = zoom;
  useEffect(() => { const b = box.current, w = e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); lens.current(Math.exp(-e.deltaY * (Math.abs(e.deltaY) > 40 ? 0.0016 : 0.01)), e.clientX - b.getBoundingClientRect().left); } else if (e.deltaY && !e.deltaX && !e.shiftKey && b.scrollWidth > b.clientWidth) { e.preventDefault(); b.scrollLeft += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY; } }; b.addEventListener('wheel', w, { passive: false }); return () => b.removeEventListener('wheel', w); }, []);
  const tr = tracer(g, ui.s.trace), dim = c => (tr && !tr.on(c) ? ' dim' : ''), past = M.sorted(g.focuses, 'at'), legs = M.legs(g);
  const pick = id => ui.set({ sel: sel === id ? null : id }), c = M.cardOf(g, sel), num = {}; M.periodsOf(g).forEach((p, i) => (num[p.id] = i + 1));
  const canAdd = store.canPlay && (g.phase === 'play' || g.setupStep === 3), gc = r => ({ gridColumn: `${r.a} / ${r.b}` }), sty = { gridTemplateColumns: `repeat(${T.n},${cw.toFixed(2)}px)` };
  useEffect(() => { const id = ui.s.focusOn?.id; id && box.current?.querySelector(`[data-card="${id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, [ui.s.focusOn]);
  const entries = M.vals(g.codex).sort((a, b) => a.name.localeCompare(b.name)), tiny = c => (all ? c.title || undefined : undefined);
  // Dots stand in short columns above each other when it gets crowded, as large as the narrowest place allows. Time still runs from left to right.
  const many = useMemo(() => T.P.filter(r => !r.c.ghost).map(r => { const ev = M.eventsOf(g, r.c.id); return { r, event: ev, scene: ev.flatMap(e => M.scenesOf(g, e.id)) }; }), [T]), high = Math.max(40, (tall - 48) / 3 - 26), wide = r => (r.b - r.a) * cw - 2, stack = (n, r, p) => Math.ceil(n / Math.max(1, Math.floor(wide(r) / p)));
  let dot = 22; if (all) while (dot > 6 && many.some(m => dot > wide(m.r) * 1.2 || Math.max(stack(m.event.length, m.r, dot), stack(m.scene.length, m.r, dot)) * dot > high)) dot--;
  const dots = type => many.map(m => { const l = m[type], gap = Math.max(1.5, dot * 0.2), z = dot - gap; return <div class="cell dotbox" style={gc(m.r)} key={m.r.c.id}><div style={{ gridTemplateRows: `repeat(${Math.max(1, stack(l.length, m.r, dot))},${z}px)`, gridAutoColumns: z + 'px', gap: gap + 'px' }}>{l.map(x => <button key={x.id} class={'dotc ' + (x.tone || 'open') + (sel === x.id ? ' sel' : '') + dim({ ...x, type })} aria-label={x.title || x.question} title={x.title || x.question} onClick={() => pick(x.id)} />)}</div></div>; });
  return <Box kind="page" class="timeline">
    <div class="tl-tools">{entries.length + past.length + legs.length > 0 && <label class="trace"><Crosshair /><span>Trace</span><select value={tr ? ui.s.trace : ''} onChange={e => ui.set({ trace: e.currentTarget.value })}><option value="">Everything</option>{past.length > 0 && <optgroup label="Focus">{past.map(f => <option value={'f:' + f.id} key={f.id}>{f.round}. {f.text}</option>)}</optgroup>}{legs.length > 0 && <optgroup label="Legacy">{legs.map(l => <option value={'l:' + l.id} key={l.id}>{l.text}</option>)}</optgroup>}{Object.keys(M.CATS).map(k => { const l = entries.filter(e => e.cat === k); return l.length ? <optgroup label={M.CATS[k]} key={k}>{l.map(e => <option value={e.id} key={e.id}>{e.name}</option>)}</optgroup> : null; })}</select></label>}</div>
    <div class="panel tl-zoom"><button class="icon ghost" aria-label="Zoom out" title="Narrower cards" onClick={() => zoom(1 / 1.25)}><Minus /></button><button class="pct" title="Back to 100%" onClick={() => zoom(1 / (all ? tight / COL : k))}>{Math.round((cw / COL) * 100)}%</button><button class="icon ghost" aria-label="Zoom in" title="Wider cards" onClick={() => zoom(1.25)}><Plus /></button><i class="vr" /><button class={'icon ghost whole' + (all ? ' on' : '')} aria-pressed={all} aria-label="The whole history" title={all ? 'Back to the cards' : 'See the whole history at once'} onClick={whole}>{all ? <Shrink /> : <Expand />}</button></div>
    <div class="tl-wrap"><div class="tl-scroll" ref={box}><div class={'tl' + (all ? ' all' : '')} ref={bed}>
      <div class="lane-l"><span>Periods</span></div><div class="lane pl" style={sty}>{T.P.map(r => <div class={'cell' + ((r.b - r.a) * cw < 30 ? ' thin' : (r.b - r.a) * cw < 250 ? ' slim' : '') + (r.c.ghost ? '' : dim({ ...r.c, type: 'period' }))} style={gc(r)} key={r.c.id} title={tiny(r.c)}>{r.c.ghost ? <Ghost q={r.c.ghost} /> : <><PeriodCard c={r.c} pk={pk[r.c.id]} n={num[r.c.id]} live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} /><b class="num" aria-hidden="true">{num[r.c.id]}</b>{canAdd && r.c.bookend !== 'end' && <button class="plus" title="Add a Period here" aria-label={`Add a Period after ${r.c.title}`} onClick={() => openForm(t, 'period', { after: r.c.id })}><Plus /></button>}</>}</div>)}</div>
      <div class="lane-l"><span>Events</span></div><div class="lane el" style={sty}>{all ? dots('event') : T.E.map(r => <div class={'cell' + (r.c.ghost ? '' : dim({ ...r.c, type: 'event' }))} style={gc(r)} key={r.c.id}><i class="up" />{r.c.ghost ? <Ghost q={r.c.ghost} /> : <EventCard c={r.c} pk={pk[r.c.id]} desc live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} />}</div>)}
        {canAdd && !all && T.P.filter(r => !r.c.ghost && !M.eventsOf(g, r.c.id).length && !T.E.some(e => e.a === r.a)).map(r => <div class="cell" style={gc(r)} key={'a' + r.c.id}><button class="addslot" onClick={() => openForm(t, 'event', { period: r.c.id })}><Plus />Event</button></div>)}</div>
      <div class="lane-l"><span>Scenes</span></div><div class="lane sl" style={sty}>{all ? dots('scene') : T.S.map(r => <div class={'cell' + (r.c.ghost ? '' : dim({ ...r.c, type: 'scene' }))} style={gc(r)} key={r.c.id}><i class="up" />{r.c.ghost ? <Ghost q={r.c.ghost} /> : <SceneCard c={r.c} pk={pk[r.c.id]} live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} onOpen={() => ui.set({ view: 'canvas', level: 'stage', stageId: r.c.id })} />}</div>)}{!T.S.length && <p class="empty lane-empty">Scenes will line up here under their Events.</p>}</div>
    </div></div></div>
    <div class="panel tl-bar">{c && c.type !== 'entry' ? <><p><span class="lab">Selected {KIND[c.type]}</span><b>{M.cardName(c)}</b></p>
      {!M.isLiveScene(c) && store.canPlay && <div class="tl-tone"><span class="lab">Tone</span><Seg small label="Tone" value={c.tone} onChange={v => v !== c.tone && store.commit({ [`${M.coll[c.type]}/${c.id}/tone`]: v, ...(c.why ? { [`${M.coll[c.type]}/${c.id}/why`]: null } : {}) })} options={[['light', 'Light', <Tone t="light" />], ['dark', 'Dark', <Tone t="dark" />]]} /></div>}<span class="grow" />
      {canAdd && c.type === 'period' && <button class="btn" onClick={() => openForm(t, 'event', { period: c.id })}><Plus />Event</button>}{canAdd && c.type === 'event' && <button class="btn" onClick={() => openForm(t, 'scene', { event: c.id })}><Plus />Scene</button>}
      {store.canPlay && <button class="btn" onClick={() => ui.set({ panel: { edit: c.id } })}><Pencil />Edit</button>}<button class="btn" onClick={() => ui.set({ view: 'canvas', level: 'chronicle', focusOn: { id: c.id, n: Date.now() } })}><ExternalLink />Jump to Canvas</button>{c.type === 'scene' && <button class="btn primary" onClick={() => ui.set({ view: 'canvas', level: 'stage', stageId: c.id })}><Clapperboard />Open in Stage</button>}</>
      : <p class="hint">Select a card to see its details, change its tone or jump to it on the canvas.</p>}</div>
  </Box>;
}
