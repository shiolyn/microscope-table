import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Plus, Minus, ExternalLink, Clapperboard, Pencil, Crosshair } from 'lucide-preact';
import * as M from './model.js';
import { useT, Tone, Seg, liveMap, ghosts, picks, KIND } from './core.jsx';
import { ls } from './store.js';
import { openForm } from './forms.jsx';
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
export function Timeline() {
  const t = useT(), { store, ui } = t, g = store.game, sel = ui.s.sel, gh = ghosts(store), live = liveMap(store), pk = picks(store, ui), box = useRef();
  const T = useMemo(() => grid(g, gh), [g, JSON.stringify(gh.map(q => [q.kind, q.period, q.event, q.after, q.p?.id]))]);
  const [k, setK] = useState(ls.get('tz', innerWidth < 760 ? 0.8 : 1)), zoom = f => { const v = Math.max(0.5, Math.min(1.5, k * f)); setK(v); ls.set('tz', v); };
  const trace = g.codex?.[ui.s.trace] ? { ...g.codex[ui.s.trace], id: ui.s.trace } : null, dim = c => (trace && !M.entryOnCard(trace, c) ? ' dim' : '');
  const pick = id => ui.set({ sel: sel === id ? null : id }), c = M.cardOf(g, sel), num = {}; M.periodsOf(g).forEach((p, i) => (num[p.id] = i + 1));
  const canAdd = store.canPlay && (g.phase === 'play' || g.setupStep === 3), gc = r => ({ gridColumn: `${r.a} / ${r.b}` });
  useEffect(() => { const id = ui.s.focusOn?.id; id && box.current?.querySelector(`[data-card="${id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [ui.s.focusOn]);
  const entries = M.vals(g.codex).sort((a, b) => a.name.localeCompare(b.name));
  return <div class="timeline">
    <div class="tl-tools">{entries.length > 0 && <label class="trace"><Crosshair /><span>Trace</span><select value={ui.s.trace} onChange={e => ui.set({ trace: e.currentTarget.value })}><option value="">Everything</option>{entries.map(e => <option value={e.id} key={e.id}>{e.name}</option>)}</select></label>}</div>
    <div class="tl-wrap"><div class="tl-scroll" ref={box}><div class="tl" style={{ '--k': k }}>
      <div class="lane-l">Periods</div><div class="lane pl" style={{ '--n': T.n }}>{T.P.map(r => <div class={'cell' + (r.c.ghost ? '' : dim({ ...r.c, type: 'period' }))} style={gc(r)} key={r.c.id}>{r.c.ghost ? <Ghost q={r.c.ghost} /> : <><PeriodCard c={r.c} pk={pk[r.c.id]} n={num[r.c.id]} live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} />{canAdd && r.c.bookend !== 'end' && <button class="plus" title="Add a Period here" aria-label={`Add a Period after ${r.c.title}`} onClick={() => openForm(t, 'period', { after: r.c.id })}><Plus /></button>}</>}</div>)}</div>
      <div class="lane-l">Events</div><div class="lane el" style={{ '--n': T.n }}>{T.E.map(r => <div class={'cell' + (r.c.ghost ? '' : dim({ ...r.c, type: 'event' }))} style={gc(r)} key={r.c.id}><i class="up" />{r.c.ghost ? <Ghost q={r.c.ghost} /> : <EventCard c={r.c} pk={pk[r.c.id]} desc live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} />}</div>)}
        {canAdd && T.P.filter(r => !r.c.ghost && !M.eventsOf(g, r.c.id).length && !T.E.some(e => e.a === r.a)).map(r => <div class="cell" style={gc(r)} key={'a' + r.c.id}><button class="addslot" onClick={() => openForm(t, 'event', { period: r.c.id })}><Plus />Event</button></div>)}</div>
      <div class="lane-l">Scenes</div><div class="lane sl" style={{ '--n': T.n }}>{T.S.map(r => <div class={'cell' + (r.c.ghost ? '' : dim({ ...r.c, type: 'scene' }))} style={gc(r)} key={r.c.id}><i class="up" />{r.c.ghost ? <Ghost q={r.c.ghost} /> : <SceneCard c={r.c} pk={pk[r.c.id]} live={live[r.c.id]} sel={sel === r.c.id} onSelect={() => pick(r.c.id)} onOpen={() => ui.set({ view: 'canvas', level: 'stage', stageId: r.c.id })} />}</div>)}{!T.S.length && <p class="empty lane-empty">Scenes will line up here under their Events.</p>}</div>
    </div></div>
    <div class="panel tl-zoom"><button class="icon ghost" aria-label="Zoom out" onClick={() => zoom(1 / 1.15)}><Minus /></button><button class="pct" onClick={() => { setK(1); ls.set('tz', 1); }}>{Math.round(k * 100)}%</button><button class="icon ghost" aria-label="Zoom in" onClick={() => zoom(1.15)}><Plus /></button></div></div>
    <div class="panel tl-bar">{c && c.type !== 'entry' ? <><p><span class="lab">Selected {KIND[c.type]}</span><b>{M.cardName(c)}</b></p>
      {!M.isLiveScene(c) && store.canPlay && <div class="tl-tone"><span class="lab">Tone</span><Seg small label="Tone" value={c.tone} onChange={v => v !== c.tone && store.commit({ [`${M.coll[c.type]}/${c.id}/tone`]: v })} options={[['light', 'Light', <Tone t="light" />], ['dark', 'Dark', <Tone t="dark" />]]} /></div>}<span class="grow" />
      {canAdd && c.type === 'period' && <button class="btn" onClick={() => openForm(t, 'event', { period: c.id })}><Plus />Event</button>}{canAdd && c.type === 'event' && <button class="btn" onClick={() => openForm(t, 'scene', { event: c.id })}><Plus />Scene</button>}
      {store.canPlay && <button class="btn" onClick={() => ui.set({ panel: { edit: c.id } })}><Pencil />Edit</button>}<button class="btn" onClick={() => ui.set({ view: 'canvas', level: 'chronicle', focusOn: { id: c.id, n: Date.now() } })}><ExternalLink />Jump to Canvas</button>{c.type === 'scene' && <button class="btn primary" onClick={() => ui.set({ view: 'canvas', level: 'stage', stageId: c.id })}><Clapperboard />Open in Stage</button>}</>
      : <p class="hint">Select a card to see its details, change its tone or jump to it on the canvas.</p>}</div>
  </div>;
}
