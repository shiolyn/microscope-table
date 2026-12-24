import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Plus, Pin, Lock, Trash2, Map as MapIcon, Minus, ChevronUp, ChevronDown, Maximize, Eye, ArrowLeftRight, Spline, RotateCw } from 'lucide-preact';
import * as M from './model.js';
import { loc } from './i18n.js';
import { useT, Tone, Dots, Who, Seg, liveMap, ghosts, picks, Picks, isTyping, KIND, toast, useForce, plural } from './core.jsx';
import { ls } from './store.js';
import { openForm } from './forms.jsx';

// ---------- text measuring so that fixed-height cards never cut words by surprise ----------
let mctx; const mcache = new Map();
export function lines(text, font, width, max) {
  const k = font + width + '|' + text; let n = mcache.get(k);
  if (n == null) {
    mctx ||= document.createElement('canvas').getContext('2d'); mctx.font = font; n = 0;
    for (const para of String(text || '').split('\n')) { let w = 0; n++; for (const word of para.split(/\s+/)) { let x = mctx.measureText(word + ' ').width; if (w && w + x > width) { n++; w = 0; } while (x > width) { n++; x -= width; } w += x; } }
    mcache.set(k, n); if (mcache.size > 3000) mcache.clear();
  }
  return Math.max(1, Math.min(n, max));
}
const PW = 232, PH = 236, GAP = 74, EW = 232, SW = 216, IND = 32;
const TF = '600 14px Barlow', SF = '500 13.5px Barlow', AF = '400 13px Barlow';
const upper = (s, l) => String(s || '').toLocaleUpperCase(l);
export function layout(g, level, gh = []) {
  const at = {}, cols = []; let x = 0;
  const ps = M.periodsOf(g).slice();
  gh.filter(q => q.kind === 'period').forEach((q, i) => { const j = ps.findIndex(p => p.id === q.after); if (j >= 0) ps.splice(j + 1, 0, { id: 'ghost-p' + i, ghost: q }); });
  for (const p of ps) {
    at[p.id] = { x, y: 0, w: PW, h: PH, type: 'period', c: p }; const col = { p, x, bottom: PH };
    if (level !== 'eras' && !p.ghost) {
      let y = PH + 34;
      const put = (list, q, i, tag) => { const j = q.after ? list.findIndex(e => e.id === q.after) : -1; list.splice(j + 1, 0, { id: tag + i, ghost: q }); };
      const es = M.eventsOf(g, p.id); gh.filter(q => q.kind === 'event' && q.period === p.id).forEach((q, i) => put(es, q, i, 'ghost-e-' + p.id));
      for (const e of es) {
        const h = e.ghost ? 62 : 36 + lines(upper(e.title, M.contentLang(g)), TF, EW - 52, 4) * 18 + 10;
        at[e.id] = { x, y, w: EW, h, type: 'event', c: e, par: p.id }; y += h + 14;
        if (e.ghost) continue;
        const ss = M.scenesOf(g, e.id); gh.filter(q => q.kind === 'scene' && q.event === e.id).forEach((q, i) => put(ss, q, i, 'ghost-s-' + e.id));
        for (const s of ss) {
          const sh = s.ghost ? 62 : 36 + lines(s.question, SF, SW - 44, 5) * 18 + (s.answer || M.isLiveScene(s) ? 8 + lines('Answer: ' + (s.answer || 'x'), AF, SW - 44, 3) * 17 : 0) + 12;
          at[s.id] = { x: x + IND, y, w: SW, h: sh, type: 'scene', c: s, par: e.id }; y += sh + 12;
        }
        y += 6;
      }
      col.bottom = y - 6;
    }
    cols.push(col); x += PW + GAP;
  }
  const w = Math.max(PW, x - GAP), h = Math.max(...cols.map(c => c.bottom), PH);
  return { at, cols, w, h };
}
const anchorOf = (L, x, y) => { let best = null, bd = 520; for (const id in L.at) { const r = L.at[id]; if (r.c.ghost) continue; const dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h), q = Math.hypot(dx, dy); if (q < bd) { bd = q; best = id; } } return best ? { a: best, x: x - L.at[best].x, y: y - L.at[best].y, ax: x, ay: y } : { x, y, ax: x, ay: y }; };
const resolve = (L, n) => (n.a ? (L.at[n.a] ? { x: L.at[n.a].x + n.x, y: L.at[n.a].y + n.y } : null) : { x: n.x, y: n.y });
const STICKY = ['#FBEFB4', '#FCDCC9', '#D8E5D2', '#D3E0EC'];

function LiveTag({ l }) { return l && l.kind === 'edit' ? <span class="live-tag" style={{ '--live': l.color }}>{l.label}<Dots /></span> : null; }
export const liveCls = l => (l ? ' live at-' + l.kind : '');
export const liveSty = l => (l ? { '--live': l.color } : {});

export function PeriodCard({ c, n, pk, live, sel, onSelect, onOpen, style }) {
  return <article class={`card period ${c.tone || 'light'}${sel ? ' sel' : ''}${liveCls(live)}`} style={{ ...style, ...liveSty(live) }} data-card={c.id} title={live?.label}>
    <button class="card-hit" onClick={onSelect} onDblClick={onOpen} aria-label={`Period ${n}: ${c.title || 'not named yet'}`} />
    <LiveTag l={live} /><Picks l={pk} /><Tone t={c.tone} /><span class="k">Period {n}</span><h3>{c.title || 'Not named yet'}</h3><p>{c.desc}</p>{c.bookend && <span class="be">{loc(c.bookend)}</span>}
  </article>;
}
export function EventCard({ c, pk, live, sel, onSelect, style, desc }) {
  return <article class={`card event ${c.tone || 'light'}${sel ? ' sel' : ''}${liveCls(live)}`} style={{ ...style, ...liveSty(live) }} data-card={c.id} title={live?.label}>
    <button class="card-hit" onClick={onSelect} aria-label={`Event: ${c.title}`} />
    <LiveTag l={live} /><Picks l={pk} /><span class="k"><Tone t={c.tone} />Event</span><h3>{c.title}</h3>{desc && c.desc && <p>{c.desc}</p>}
  </article>;
}
export function SceneCard({ c, pk, live, sel, onSelect, onOpen, style }) {
  const open = M.isLiveScene(c), tone = c.tone || 'open';
  return <article class={`card scene ${tone}${sel ? ' sel' : ''}${liveCls(live)}`} style={{ ...style, ...liveSty(live) }} data-card={c.id} title={live?.label}>
    <button class="card-hit" onClick={onSelect} onDblClick={onOpen} aria-label={`Scene: ${c.question}`} />
    <LiveTag l={live} /><Picks l={pk} /><span class="k"><Tone t={c.tone} />Scene{c.kind === 'dictated' ? ', dictated' : ''}</span><h3>{c.question}</h3>
    {(c.answer || open || c.status === 'moot') && <p class="ans">{c.answer ? <><b>Answer</b> {c.answer}</> : open ? 'Being played now' : 'Left unanswered'}</p>}
  </article>;
}
export function Ghost({ q, style }) { return <div class="card ghostcard" style={{ ...style, '--live': q.p?.color }}><span>{q.mine ? `Your ${KIND[q.kind]} goes here` : <><Who p={q.p} /> is writing {q.kind === 'event' ? 'an Event' : q.kind === 'scene' ? 'a Scene' : 'a Period'}</>}{!q.mine && <Dots />}</span></div>; }

export function Canvas() {
  const t = useT(), { store, ui } = t, g = store.game, S = ui.s, level = S.level === 'stage' ? 'chronicle' : S.level;
  const gh = ghosts(store), live = liveMap(store), pk = picks(store, ui);
  const L = useMemo(() => layout(g, level, gh), [g, level, JSON.stringify(gh.map(q => [q.kind, q.period, q.event, q.after, q.p?.id])), t.fonts]);
  const vp = useRef(), world = useRef(), cam = useRef({ x: 0, y: 0, k: 1, ready: false }), [zoom, setZoom] = useState(1), [map, setMapS] = useState(ls.get('map', false)), setMap = v => { setMapS(v); ls.set('map', v); };
  const [cur, setCur] = useState(null), [selNote, setSelNote] = useState(null), pts = useRef(new Map()), drag = useRef(null), force = useForce();
  const went = useRef(0), [flash, setFlash] = useState(null), notes = { ...(g.notes || {}), ...(store.kind === 'cloud' ? store.mine : {}) };
  const LR = useRef(L); LR.current = L;
  const mapSubs = useRef(() => {});
  const paint = () => {
    const c = cam.current; if (!world.current) return;
    world.current.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.k})`;
    vp.current.style.backgroundPosition = `${c.x}px ${c.y}px`; vp.current.style.backgroundSize = `${24 * Math.max(c.k, 0.5)}px ${24 * Math.max(c.k, 0.5)}px`;
    mapSubs.current(); t.camTick?.();
  };
  // While the table moves the browser may reuse its picture of it, which is quick. Once it rests, everything is drawn fresh at the new size, so text is sharp at any zoom.
  const restT = useRef(0), stir = () => { const w = world.current; if (!w) return; if (!restT.current) w.classList.add('moving'); clearTimeout(restT.current); restT.current = setTimeout(() => { restT.current = 0; const c = cam.current; c.x = Math.round(c.x); c.y = Math.round(c.y); world.current?.classList.remove('moving'); paint(); }, 160); };
  useEffect(() => () => clearTimeout(restT.current), []);
  t.cam = cam;
  const insets = () => { const W = vp.current.clientWidth, H = vp.current.clientHeight, wide = W > 900; return { l: wide ? (S.left ? 312 : 76) : 14, r: wide ? (S.panel || S.sel || S.hist || M.activeScene(g) ? 376 : 24) : 14, t: wide ? 158 : 128, b: wide ? 104 : 150, W, H }; };
  const fit = () => { const L = LR.current, i = insets(), aw = i.W - i.l - i.r, ah = i.H - i.t - i.b, k = Math.max(i.W > 900 ? 0.45 : 0.55, Math.min(1.1, aw / L.w, Math.max(ah / L.h, 0.8))); const c = cam.current; c.k = k; c.x = L.w * k < aw ? i.l + (aw - L.w * k) / 2 : i.l; c.y = i.t + Math.max(0, Math.min(60, (ah - L.h * k) / 2)); c.ready = true; setZoom(k); paint(); };
  const zoomAt = (k, px, py) => { const c = cam.current; c.auto = false; k = Math.max(0.25, Math.min(2, k)); c.x = px - (px - c.x) * (k / c.k); c.y = py - (py - c.y) * (k / c.k); c.k = k; setZoom(k); stir(); paint(); };
  const zoomBy = f => zoomAt(cam.current.k * f, vp.current.clientWidth / 2, vp.current.clientHeight / 2);
  useLayoutEffect(() => { if (!cam.current.ready) { const saved = t.savedCam; if (saved) { Object.assign(cam.current, saved); setZoom(saved.k); paint(); } else { fit(); cam.current.auto = true; } } else if (cam.current.auto && cam.current.sig !== L.w + 'x' + L.h) { cam.current.sig = L.w + 'x' + L.h; fit(); } else paint(); });
  useEffect(() => () => { t.savedCam = { ...cam.current }; }, []);
  useEffect(() => { // bring a card into view without jumping when it is already visible
    const id = S.focusOn?.id; if (S.focusOn?.note) { if (went.current === S.focusOn.n) return; went.current = S.focusOn.n; const n = notes[id], q = n && resolve(LR.current, n); if (!q) return; const c = cam.current, W = vp.current.clientWidth, H = vp.current.clientHeight; world.current.classList.add('glide'); c.auto = false; c.x = Math.round(W / 2 - (q.x + 80) * c.k); c.y = Math.round(H / 2 - (q.y + 50) * c.k); paint(); setTimeout(() => world.current?.classList.remove('glide'), 300); setFlash(id); setTimeout(() => setFlash(f => (f === id ? null : f)), 2200); return; }
    const r = id && LR.current.at[id]; if (!r) return; const c = cam.current, i = insets();
    const x = c.x + r.x * c.k, y = c.y + r.y * c.k, w = r.w * c.k, h = r.h * c.k;
    let dx = x < i.l ? i.l - x : x + w > i.W - i.r ? i.W - i.r - x - w : 0, dy = y < i.t ? i.t - y : y + h > i.H - i.b ? i.H - i.b - y - h : 0;
    if (dx || dy) { world.current.classList.add('glide'); c.x += dx; c.y += dy; paint(); setTimeout(() => world.current?.classList.remove('glide'), 300); }
  }, [S.focusOn, L]);

  const pos = e => { const b = vp.current.getBoundingClientRect(), c = cam.current; return { sx: e.clientX - b.left, sy: e.clientY - b.top, x: (e.clientX - b.left - c.x) / c.k, y: (e.clientY - b.top - c.y) / c.k }; };
  const mayTouch = n => !!n && store.mayTouch(n); // shared notes and drawings belong to the session, and to whoever their maker allows
  const save = (id, n) => (n && n.private ? store.setPrivateNote(id, n) : store.commit({ ['notes/' + id]: n }));
  const drop = (id, n) => { n.private && store.kind === 'cloud' ? store.setPrivateNote(id, null) : store.commit({ ['notes/' + id]: null }); setSelNote(null); };

  const tap = useRef(0), mineL = useRef(null), laserTick = useRef(null), shine = e => { // fast mice report several places per frame; all of them make the curve
    const b = vp.current.getBoundingClientRect(), c = cam.current, l = e.getCoalescedEvents?.() || [], at = (l.length ? l : [e]).map(v => [(v.clientX - b.left - c.x) / c.k, (v.clientY - b.top - c.y) / c.k]);
    mineL.current = { m: S.laser, pts: [...(mineL.current?.pts || []), ...at] }; laserTick.current?.(); at.forEach(q => store.laser({ m: S.laser, x: q[0], y: q[1], gap: 2 / c.k })); };
  const down = e => {
    if (e.target.closest('[data-ui]')) return; const p = pos(e);
    pts.current.set(e.pointerId, p); if (['pen', 'arrow'].includes(ui.s.tool) && e.button === 0) vp.current.setPointerCapture?.(e.pointerId);
    if (pts.current.size === 2) { const [a, b] = [...pts.current.values()]; if (drag.current?.m === 'laser') { vp.current.classList.remove('shining'); mineL.current = null; laserTick.current?.(); store.laser(null); } drag.current = { m: 'pinch', d: Math.hypot(a.sx - b.sx, a.sy - b.sy), k: cam.current.k, cx: (a.sx + b.sx) / 2, cy: (a.sy + b.sy) / 2 }; setCur(null); return; }
    const ah = e.target.dataset?.ah; if (ah && selNote && notes[selNote] && mayTouch(notes[selNote])) { vp.current.setPointerCapture?.(e.pointerId); drag.current = { m: 'ah', h: ah, id: selNote, n: notes[selNote] }; return; }
    const rot = e.target.closest('[data-rot]'); if (rot && selNote && mayTouch(notes[selNote])) { e.preventDefault(); vp.current.setPointerCapture?.(e.pointerId); const b = rot.closest('.note-c').getBoundingClientRect(), v = vp.current.getBoundingClientRect(), cx = b.left + b.width / 2 - v.left, cy = b.top + b.height / 2 - v.top; drag.current = { m: 'rot', id: selNote, n: notes[selNote], cx, cy, a: Math.atan2(p.sy - cy, p.sx - cx) }; return; }
    const tool = e.button === 1 || e.button === 2 ? 'pan' : ui.s.tool, noteEl = e.target.closest('[data-note]'); // read live, because a fast click can come before the redraw
    if (tool !== S.tool && !['pan', 'select'].includes(tool) && e.target.closest('.card')) { const el = vp.current, stop = x => x.stopPropagation(); el.addEventListener('click', stop, true); addEventListener('pointerup', () => setTimeout(() => el.removeEventListener('click', stop, true), 0), { once: true }); }
    if (tool === 'select' && noteEl && !isTyping(e)) { const id = noteEl.dataset.note, n = notes[id]; if (!mayTouch(n)) { drag.current = { m: 'pan', p, x: cam.current.x, y: cam.current.y, moved: false, bg: true, locked: n }; return; } setSelNote(id); drag.current = { m: 'note', id, n, p }; return; }
    if (tool === 'laser') { drag.current = { m: 'laser' }; vp.current.setPointerCapture?.(e.pointerId); vp.current.classList.add('shining'); shine(e); return; }
    if (tool === 'pen') { drag.current = { m: 'pen', pts: [[p.x, p.y]] }; setCur({ pen: [[p.x, p.y]] }); return; }
    if (tool === 'arrow') { drag.current = { m: 'arrow', from: p, to: p }; return; }
    if (tool === 'sticky' || tool === 'text') { const id = M.rid(); drag.current = { m: 'place', id }; save(id, { type: tool, ...anchorOf(L, p.x, p.y), t: '', by: store.pid, at: Date.now(), color: tool === 'sticky' ? 0 : null, rot: tool === 'sticky' ? [-4, -3, -2, 2, 3, 4][Math.floor(Math.random() * 6)] : null, private: tool === 'sticky' && store.kind === 'cloud' ? true : null }); setSelNote(id); ui.set({ tool: 'select' }); e.preventDefault(); return; }
    drag.current = { m: 'pan', p, x: cam.current.x, y: cam.current.y, moved: false, bg: !e.target.closest('.card,[data-note]') };
  };
  const move = e => {
    const p = pos(e); store.moveCursor(drag.current?.m === 'laser' ? null : { x: Math.round(p.x), y: Math.round(p.y) });
    if (pts.current.has(e.pointerId)) pts.current.set(e.pointerId, p); const q = drag.current; if (!q) return;
    if (q.m === 'pinch' && pts.current.size >= 2) { const [a, b] = [...pts.current.values()], cx = (a.sx + b.sx) / 2, cy = (a.sy + b.sy) / 2; cam.current.x += cx - q.cx; cam.current.y += cy - q.cy; q.cx = cx; q.cy = cy; zoomAt(q.k * Math.hypot(a.sx - b.sx, a.sy - b.sy) / q.d, cx, cy); return; }
    if (q.m === 'pan') { const dx = p.sx - q.p.sx, dy = p.sy - q.p.sy; if (!q.moved && Math.hypot(dx, dy) < 5) return; cam.current.auto = false; if (!q.moved) { q.moved = true; vp.current.setPointerCapture?.(e.pointerId); } vp.current.classList.add('grabbing'); cam.current.x = q.x + dx; cam.current.y = q.y + dy; stir(); paint(); }
    if (q.m === 'laser') shine(e);
    if (q.m === 'pen') { const l = q.pts.at(-1); if (Math.hypot(p.x - l[0], p.y - l[1]) > 3 / cam.current.k) { q.pts.push([p.x, p.y]); setCur({ pen: [...q.pts] }); } }
    if (q.m === 'arrow') { q.to = p; setCur({ arrow: [q.from, p] }); }
    if (q.m === 'ah') { q.out = bendTo(L, q.n, q.h, p); setCur({ over: q.id, n: q.out }); }
    if (q.m === 'rot') { let a = (q.n.rot || 0) + ((Math.atan2(p.sy - q.cy, p.sx - q.cx) - q.a) * 180) / Math.PI; a = ((a + 540) % 360) - 180; a = Math.max(-45, Math.min(45, a)); q.rot = Math.abs(a) < 1.5 ? 0 : Math.round(a); setCur({ tilt: q.id, rot: q.rot }); }
    if (q.m === 'note') { const dx = p.x - q.p.x, dy = p.y - q.p.y; if (Math.hypot(dx, dy) * cam.current.k > 4) { q.d = [dx, dy]; setCur({ move: q.id, d: q.d }); } }
  };
  const up = e => {
    pts.current.delete(e.pointerId); const q = drag.current; if (!q) return; if (q.m === 'pinch') { if (!pts.current.size) drag.current = null; return; }
    drag.current = null; vp.current.classList.remove('grabbing'); setCur(null);
    if (q.m === 'laser') { vp.current.classList.remove('shining'); mineL.current = null; laserTick.current?.(); store.laser(null); return; }
    if (q.m === 'pan' && q.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true), 0); }
    if (q.m === 'pan' && !q.moved) { if (q.locked && store.canPlay) toast(`${g.players?.[q.locked.by]?.name || 'Its maker'} keeps this one to themselves.`); if (q.bg) { setSelNote(null); if (S.sel) ui.set({ sel: null }); document.activeElement?.blur?.(); } }
    if (q.m === 'pen' && q.pts.length > 2) { const [x0, y0] = q.pts[0], a = anchorOf(L, x0, y0); let s = q.pts; if (s.length > 160) { const f = s.length / 160; s = Array.from({ length: 160 }, (_, i) => q.pts[Math.floor(i * f)]); } save(M.rid(), { type: 'pen', ...a, path: s.map(([x, y]) => `${Math.round(x - x0)},${Math.round(y - y0)}`).join(' '), by: store.pid, at: Date.now() }); }
    if (q.m === 'arrow' && Math.hypot(q.to.x - q.from.x, q.to.y - q.from.y) > 14) { q.id = M.rid(); save(q.id, { type: 'arrow', ...anchorOf(L, q.from.x, q.from.y), end: anchorOf(L, q.to.x, q.to.y), line: S.arrow, by: store.pid, at: Date.now() }); ui.set({ tool: 'select' }); setSelNote(q.id); }
    if (q.m === 'ah' && q.out) { const { id, ...x } = q.out; save(q.id, x); }
    if (q.m === 'rot' && q.rot == null) { const t = Date.now(); if (t - (tap.current || 0) < 450 && q.n.rot) { const { id, ...x } = q.n; save(q.id, { ...x, rot: 0 }); } tap.current = t; }
    if (q.m === 'rot' && q.rot != null && q.rot !== (q.n.rot || 0)) { const { id, ...x } = q.n; save(q.id, { ...x, rot: q.rot }); }
    if (q.m === 'note' && q.d) { const r = resolve(L, q.n), n = { ...q.n, a: null, ...anchorOf(L, r.x + q.d[0], r.y + q.d[1]) }; delete n.id; if (n.end) { const z = resolve(L, n.end); if (z) n.end = anchorOf(L, z.x + q.d[0], z.y + q.d[1]); } save(q.id, n); }
  };
  useEffect(() => {
    const el = vp.current, wheel = e => { if (e.target.closest('[data-ui] textarea')) return; e.preventDefault(); const p = pos(e); if (e.ctrlKey || e.metaKey) zoomAt(cam.current.k * Math.exp(-e.deltaY * 0.01), p.sx, p.sy); else if (e.deltaMode === 1 || (e.deltaX === 0 && !e.shiftKey && Math.abs(e.deltaY) >= 80 && Number.isInteger(e.deltaY))) zoomAt(cam.current.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12), p.sx, p.sy); else { stir(); cam.current.auto = false; cam.current.x -= e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; cam.current.y -= e.shiftKey ? 0 : e.deltaY; paint(); } };
    el.addEventListener('wheel', wheel, { passive: false }); const menu = e => e.preventDefault(); el.addEventListener('contextmenu', menu);
    return () => { el.removeEventListener('wheel', wheel); el.removeEventListener('contextmenu', menu); };
  }, []);
  useEffect(() => { const k = e => { if (isTyping(e)) return; if ((e.key === 'Delete' || e.key === 'Backspace') && selNote && notes[selNote] && mayTouch(notes[selNote])) { e.preventDefault(); drop(selNote, notes[selNote]); toast('Note deleted.', ['Undo', () => store.undo()]); } if (e.key === 'Escape') setSelNote(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });

  const pick = id => ui.set({ sel: id, hist: false, panel: S.panel?.edit ? null : S.panel });
  const num = {}; M.periodsOf(g).forEach((p, i) => (num[p.id] = i + 1));
  const canAdd = store.canPlay && (g.phase === 'play' || g.setupStep === 3);
  const trueCols = L.cols;
  const noteList = M.vals(notes).sort((a, b) => a.at - b.at);
  const col = by => g.players?.[by]?.color || 'var(--brass)';
  return <div class={'viewport tool-' + S.tool} ref={vp} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => store.moveCursor(null)}>
    <div class="world" ref={world}>
      <svg class="wires" width="1" height="1" aria-hidden="true">
        {trueCols.slice(0, -1).map(c => <path key={c.p.id} class="flow" d={`M${c.x + PW + 4} ${PH / 2}H${c.x + PW + GAP - 8}m-6 -5l6 5l-6 5`} />)}
        {level !== 'eras' && trueCols.map(c => { const es = Object.values(L.at).filter(r => r.type === 'event' && r.par === c.p.id); return <g key={c.p.id}>{es.map((r, i) => <path class="stem" key={r.c.id} d={i === 0 ? `M${c.x + PW / 2} ${PH}V${r.y}` : ''} />)}{es.map(r => { const ss = Object.values(L.at).filter(q => q.type === 'scene' && q.par === r.c.id); const l = ss.at(-1); return l ? <path class="stem" key={'s' + r.c.id} d={`M${r.x + 14} ${r.y + r.h}V${l.y + 22 - 8}q0 8 8 8H${l.x}` + ss.slice(0, -1).map(q => `M${r.x + 14} ${q.y + 14}q0 8 8 8H${q.x}`).join('')} /> : null; })}</g>; })}
      </svg>
      {Object.entries(L.at).map(([id, r]) => { const st = { left: r.x, top: r.y, width: r.w, height: r.h }; if (r.c.ghost) return <Ghost key={id} q={r.c.ghost} style={st} />;
        const pr = { key: id, c: r.c, live: live[id], pk: pk[id], sel: S.sel === id, onSelect: () => pick(id), style: st };
        return r.type === 'period' ? <PeriodCard {...pr} n={num[id]} onOpen={() => level === 'eras' && ui.set({ level: 'chronicle', focusOn: { id, n: Date.now() } })} /> : r.type === 'event' ? <EventCard {...pr} /> : <SceneCard {...pr} onOpen={() => ui.set({ level: 'stage', stageId: id })} />; })}
      {trueCols.map((c, i) => { if (c.p.ghost) return null; const es = M.eventsOf(g, c.p.id); return <div key={c.p.id}>
        {canAdd && i < trueCols.length - 1 && <button class="plus" style={{ left: c.x + PW + GAP / 2, top: PH / 2 }} aria-label={`Add a Period after ${c.p.title}`} title="Add a Period here" onClick={() => openForm(t, 'period', { after: c.p.id })}><Plus /></button>}
        {level === 'eras' ? <button class="count" style={{ left: c.x, top: PH + 12 }} onClick={() => ui.set({ level: 'chronicle', focusOn: { id: es[0]?.id || c.p.id, n: Date.now() } })}>{plural(es.length, 'Event')}{es.map(e => <Tone key={e.id} t={e.tone} />)}</button>
          : canAdd && <button class="addslot" style={{ left: c.x, top: c.bottom, width: EW }} onClick={() => openForm(t, 'event', { period: c.p.id })}><Plus />Event</button>}
      </div>; })}
      <svg class="ink" width="1" height="1">
        {noteList.map(n0 => { const n = cur?.over === n0.id ? { ...cur.n, id: n0.id } : n0; let r = resolve(L, n); if (!r) return null; if (cur?.move === n.id) r = { x: r.x + cur.d[0], y: r.y + cur.d[1] };
          if (n.type === 'pen') return <g key={n.id} data-note={n.id} class={selNote === n.id ? 'on' : ''} style={{ '--c': col(n.by) }} transform={`translate(${r.x} ${r.y})`}><polyline class="hit" points={n.path} /><polyline points={n.path} /></g>;
          if (n.type === 'arrow') { let z = resolve(L, n.end); if (!z) return null; if (cur?.move === n.id) z = { x: z.x + cur.d[0], y: z.y + cur.d[1] }; return <Arrow key={n.id} id={n.id} n={n} a={r} b={z} on={selNote === n.id} c={col(n.by)} />; } return null; })}
        {cur?.pen && <polyline style={{ '--c': store.me?.color }} points={cur.pen.map(p => p.join(',')).join(' ')} />}{cur?.arrow && <Arrow n={{ line: S.arrow }} a={cur.arrow[0]} b={cur.arrow[1]} c={store.me?.color} />}
      </svg>
      {noteList.filter(n => n.type === 'sticky' || n.type === 'text').map(n => { let r = resolve(L, n); if (!r) return null; if (cur?.move === n.id) r = { x: r.x + cur.d[0], y: r.y + cur.d[1] }; return <Note key={n.id} n={n} r={r} rot={cur?.tilt === n.id ? cur.rot : n.rot || 0} flash={flash === n.id} on={selNote === n.id && mayTouch(n)} save={x => save(n.id, x)} drop={() => { drop(n.id, n); toast('Note deleted.', n.private ? null : ['Undo', () => store.undo()]); }} share={t => { const { id, ...x } = { ...n, t }; if (n.private) { store.commit({ ['notes/' + id]: { ...x, private: null } }).then(ok => ok !== false && store.setPrivateNote(id, null)); } else { store.commit({ ['notes/' + id]: null }); store.setPrivateNote(id, { ...x, private: true }); } }} />; })}
      {selNote && notes[selNote] && mayTouch(notes[selNote]) && !cur && ['pen', 'arrow'].includes(notes[selNote].type) && (() => { const { id, ...n } = notes[selNote], r = resolve(L, n), z = n.end && resolve(L, n.end); if (!r) return null; if (n.type === 'pen') return <button data-ui class="icon note-del" style={{ left: r.x, top: r.y - 34 }} aria-label="Delete drawing" onClick={() => drop(selNote, n)}><Trash2 /></button>;
        if (!z) return null; const c = ctrl(n, r, z), top = Math.min(r.y, z.y, (r.y + 2 * c.y + z.y) / 4), up = x => save(selNote, { ...n, ...x });
        return <div class="panel arrowbar" data-ui style={{ left: (r.x + z.x) / 2, top: top - 14 }}><Seg small label="Arrow line" value={n.line || 'dash'} onChange={v => up({ line: v })} options={[['solid', <i class="ln" title="Solid" />], ['dash', <i class="ln d" title="Dashed" />]]} /><button class="btn mini" title="Swap start and end" onClick={() => { const e = n.end, back = bend(n, r, z); save(selNote, { ...n, a: null, ...e, end: { a: n.a || null, x: n.x, y: n.y, ax: n.ax, ay: n.ay }, cx: -back.cx, cy: -back.cy }); }}><ArrowLeftRight />Reverse</button><button class="btn mini" onClick={() => up({ cx: 0, cy: 0 })} disabled={n.cx === 0 && n.cy === 0}><Spline />Straighten</button><button class="icon ghost danger" aria-label="Delete arrow" onClick={() => { drop(selNote, n); toast('Arrow deleted.', ['Undo', () => store.undo()]); }}><Trash2 /></button></div>; })()}
      <Cursors />
    </div>
    <Lasers mine={mineL} tick={laserTick} cam={cam} />
    <div class="panel zoombar" data-ui>
      <button class="icon ghost" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.2)}><Minus /></button><button class="pct" title="Fit the whole history" onClick={() => { fit(); cam.current.auto = true; }}>{Math.round(zoom * 100)}%</button><button class="icon ghost" aria-label="Zoom in" onClick={() => zoomBy(1.2)}><Plus /></button>
      <span class="vr" /><button class="ghost mapbtn" aria-expanded={map} onClick={() => setMap(!map)}><MapIcon />Minimap{map ? <ChevronDown /> : <ChevronUp />}</button><button class="icon ghost fitbtn" aria-label="Fit the whole history" title="Fit the whole history" onClick={() => { fit(); cam.current.auto = true; }}><Maximize /></button>
      {map && <Minimap L={L} cam={cam} vp={vp} reg={f => (mapSubs.current = f)} go={(x, y) => { const c = cam.current; c.x = vp.current.clientWidth / 2 - x * c.k; c.y = vp.current.clientHeight / 2 - y * c.k; paint(); }} live={live} />}
    </div>
  </div>;
}
// The bend is stored relative to the line itself, so it survives when the cards move apart.
const bend = (n, a, b) => (n.cx != null ? { cx: n.cx, cy: n.cy || 0 } : { cx: 0, cy: b.x < a.x ? 0.16 : -0.16 });
const ctrl = (n, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, { cx, cy } = bend(n, a, b); return { x: (a.x + b.x) / 2 + dx * cx - dy * cy, y: (a.y + b.y) / 2 + dy * cx + dx * cy }; };
function bendTo(L, n, part, p) {
  if (part === 'start') return { ...n, a: null, ...anchorOf(L, p.x, p.y) }; if (part === 'end') return { ...n, end: anchorOf(L, p.x, p.y) };
  const a = resolve(L, n), b = resolve(L, n.end), dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy || 1, mx = 2 * p.x - (a.x + b.x), my = 2 * p.y - (a.y + b.y); // the handle sits on the curve, half as far out as the control point
  const cx = (mx * dx + my * dy) / q, cy = (my * dx - mx * dy) / q; return { ...n, cx: Math.abs(cx) < 0.03 ? 0 : cx, cy: Math.abs(cy) < 0.03 ? 0 : cy };
}
function Arrow({ id, n, a, b, c, on }) {
  const k = ctrl(n, a, b), ang = Math.atan2(b.y - k.y, b.x - k.x), p = o => `${b.x - 11 * Math.cos(ang + o)} ${b.y - 11 * Math.sin(ang + o)}`, dd = `M${a.x} ${a.y}Q${k.x} ${k.y} ${b.x} ${b.y}`, H = (h, x, y) => <circle data-ah={h} class={'ah ' + h} cx={x} cy={y} r="7" />;
  return <g data-note={id} class={'arrow' + (on ? ' on' : '')} style={{ '--c': c }}><path class="hit" d={dd} /><path class={n.line === 'solid' ? '' : 'dash'} d={dd} /><path d={`M${p(0.45)}L${b.x} ${b.y}L${p(-0.45)}`} />{on && <>{H('start', a.x, a.y)}{H('mid', (a.x + 2 * k.x + b.x) / 4, (a.y + 2 * k.y + b.y) / 4)}{H('end', b.x, b.y)}</>}</g>;
}
function Note({ n, r, rot, on, flash, save, drop, share }) {
  const { store } = useT(), g = store.game, [v, set] = useState(null), ta = useRef(); const txt = v ?? n.t ?? '';
  const done = () => { if (v != null && v !== n.t) { const { id, ...x } = n; if (!v.trim() && !n.t) drop(); else save({ ...x, t: v }); } set(null); };
  useLayoutEffect(() => { if (on && !n.t && n.by === store.pid) ta.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const e = ta.current; if (e) { e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; } }, [txt, on]);
  return <div data-note={n.id} class={`note-c ${n.type}${on ? ' on' : ''}${flash ? ' flash' : ''}`} style={{ left: r.x, top: r.y, '--n': STICKY[n.color || 0], '--c': g.players?.[n.by]?.color }}>
    <div class="sheet" style={n.type === 'sticky' && rot ? { transform: `rotate(${rot}deg)` } : null}>{n.type === 'sticky' && <span class="note-top"><span class="note-by" title={g.players?.[n.by]?.name}>{n.private ? <><Lock />Only you</> : <Pin />}</span></span>}
    {on || !txt ? <textarea ref={ta} data-ui rows={1} value={txt} placeholder={n.type === 'sticky' ? 'Write a note' : 'Text'} onInput={e => set(e.currentTarget.value)} onBlur={done} aria-label="Note" /> : <p>{txt}</p>}
      {on && n.type === 'sticky' && <button class="tilt" data-rot title="Drag to tilt, double-click to straighten" aria-label="Tilt the note" onKeyDown={e => { const d = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (d) { e.preventDefault(); const { id, ...x } = n; save({ ...x, t: txt, rot: Math.max(-45, Math.min(45, rot + d)) }); } }}><RotateCw /></button>}</div>
    {on && <div class="note-bar panel" data-ui onPointerDown={e => e.preventDefault()}>{n.type === 'sticky' && STICKY.map((c, i) => <button key={c} class="sw" style={{ background: c }} aria-label={'Colour ' + (i + 1)} onClick={() => { const { id, ...x } = n; save({ ...x, t: txt, color: i }); }} />)}{n.type === 'sticky' && store.kind === 'cloud' && <button class="btn mini" onClick={() => { set(null); share(txt); }}>{n.private ? <><Eye />Show the table</> : <><Lock />Only me</>}</button>}<button class="icon ghost danger" aria-label="Delete note" onClick={drop}><Trash2 /></button></div>}
  </div>;
}
function Cursors() {
  const { store } = useT(), f = useForce(); useEffect(() => { store.cursorSubs.add(f); return () => store.cursorSubs.delete(f); }, [store]);
  if (store.kind !== 'cloud') return null; const g = store.game;
  return Object.entries(store.cursors).filter(([u, c]) => u !== store.cid && c && store.peers[u]).map(([u, c]) => { const p = g.players?.[store.peers[u].pid]; return p && <div class="cursor" key={u} style={{ transform: `translate(${c.x}px,${c.y}px)`, '--c': p.color }}><svg width="20" height="20" viewBox="0 0 20 20"><path d="M2 2l15 6-6.5 2.4L8 17z" /></svg><span>{p.name}</span></div>; });
}
/**
 * Laser pointers, drawn above the table and outside of Preact, so nothing else has to redraw. Drawn as SVG and not on a
 * full-size canvas: only the part around the pointer is painted again, which is a lot quicker without a good graphics card.
 * Every track is a list of [x, y, time to show it]. Points from others come in small parcels and are played back at the
 * pace they were made. A trail is made of solid pieces in one colour that get thinner with age, so no joints show.
 */
const TRAIL = 850;
function Lasers({ mine, tick, cam }) {
  const { store } = useT(), ref = useRef();
  useEffect(() => {
    const T = {}, el = ref.current; let raf = 0;
    const N = 16, svg = (tag, to, at) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); to.append(e); return e; };
    const layer = (to, w) => ({ w, g: to, p: Array.from({ length: N }, (_, i) => svg('path', to, { 'stroke-width': Math.max(0.4, w * ((i + 0.6) / N) ** 1.25).toFixed(2) })) });
    const build = () => { const root = svg('svg', el, {}), a = layer(svg('g', root, { opacity: 0.24 }), 17), b = layer(svg('g', root, {}), 7.5), name = document.createElement('span'); name.className = 'lname'; el.append(name); return { root, a, b, name, d: [svg('circle', a.g, { r: 12 }), svg('circle', b.g, { r: 5.5 }), svg('circle', b.g, { r: 2.2, class: 'hot' })] }; };
    const feed = () => {
      const now = performance.now(), m = mine.current, there = {};
      if (m) { there.me = 1; const t = (T.me ||= { pts: [] }); if (t.off) t.pts = []; t.m = m.m; t.off = 0; t.p = store.me; for (const q of m.pts.splice(0)) t.pts.push([q[0], q[1], now]); }
      for (const u in store.lasers) {
        if (u === store.cid) continue; const l = store.lasers[u]; there[u] = 1; const t = (T[u] ||= { pts: [], n: null }); if (t.n === l.n && t.off === 0) continue;
        const a = String(l.p || '').split(',').map(Number), pts = []; for (let i = 0; i + 1 < a.length && i < 160; i += 2) if (isFinite(a[i]) && isFinite(a[i + 1])) pts.push([a[i], a[i + 1]]); if (!pts.length) continue;
        const n = +l.n || 0, d = Math.min(Math.max(+l.d || 80, 16), 400); if (t.off) { t.pts = []; t.lag = null; } t.n = l.n; t.m = l.m; t.off = 0; t.p = store.game.players?.[u.split('_')[0]];
        // Played by the clock of the sender, a moment later. The wait grows as soon as a parcel comes too late, and shrinks slowly while the connection is steady.
        const need = now - (n - d) + 12; t.lag = t.lag == null ? need + 60 : Math.max(need, t.lag - 2); if (t.lag > need + 500) t.lag = need + 60;
        const last = t.pts.at(-1), end = last ? last[2] : 0, from = Math.max(end, n - d + t.lag), span = Math.max(12, n + t.lag - from);
        if (last && from - end > 30) t.pts.push([last[0], last[1], from - 1]);
        pts.forEach((q, i) => t.pts.push([q[0], q[1], from + (span * (i + (last ? 1 : 0))) / pts.length]));
      }
      for (const u in T) if (!there[u] && !T[u].off) T[u].off = Math.min(now + 400, Math.max(now, T[u].pts.at(-1)?.[2] || 0)) + (u === 'me' ? 0 : 1);
      if (!raf && Object.keys(T).length) raf = requestAnimationFrame(frame);
    };
    /** Where the pointer is right now: between the last point that is due and the next one. */
    const head = (t, now) => { let i = t.pts.length - 1; while (i > 0 && t.pts[i][2] > now) i--; const a = t.pts[i], b = t.pts[i + 1]; if (!a || a[2] > now) return null; const f = b ? (now - a[2]) / (b[2] - a[2] || 1) : 0; return { i, x: b ? a[0] + (b[0] - a[0]) * f : a[0], y: b ? a[1] + (b[1] - a[1]) * f : a[1], at: b ? now : a[2] }; };
    /** A smooth curve through the middles of the points, cut into short pieces: [x, y, time]. */
    const curve = (t, h, now, c) => {
      const p = []; for (let i = 0; i <= h.i; i++) if (now - t.pts[i][2] < TRAIL + 120) p.push(t.pts[i]); p.push([h.x, h.y, h.at]); if (p.length < 2) return [];
      const S = p.map(q => [q[0] * c.k + c.x, q[1] * c.k + c.y, q[2]]), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], out = [S[0]]; let a = S[0];
      for (let i = 1; i < S.length; i++) { const q = i < S.length - 1 ? S[i] : mid(a, S[i]), z = i < S.length - 1 ? mid(S[i], S[i + 1]) : S[i], n = Math.min(24, Math.max(1, Math.ceil((Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(z[0] - q[0], z[1] - q[1])) / 4))); for (let s = 1; s <= n; s++) { const f = s / n, g = 1 - f; out.push([0, 1, 2].map(d => g * g * a[d] + 2 * f * g * q[d] + f * f * z[d])); } a = z; }
      return out;
    };
    const frame = () => {
      raf = 0; const now = performance.now(), c = cam.current, on = []; let n = 0;
      for (const u in T) {
        const t = T[u]; let k = 0; while (k < t.pts.length - 2 && now - t.pts[k + 1][2] > TRAIL + 120) k++; if (k) t.pts.splice(0, k);
        if (t.off && now > t.off + (t.m === 'trail' ? TRAIL : 0)) { t.el?.root.remove(); t.el?.name.remove(); delete T[u]; continue; }
        const h = t.pts.length && head(t, now); if (!h) continue; const e = (t.el ||= build()), show = !t.off || now < t.off, X = (h.x * c.k + c.x).toFixed(1), Y = (h.y * c.k + c.y).toFixed(1), col = t.p?.color || '#CF952F';
        if (e.col !== col) { e.col = col; e.root.style.setProperty('--c', col); e.name.style.setProperty('--c', col); }
        // The trail goes into a few paths by thickness, from the thin old end to the thick new one.
        const l = t.m === 'trail' ? curve(t, h, now, c) : [], D = Array(N).fill(''); let was = -1, v = 0.08; n = Math.max(n, l.length);
        for (let i = 1; i < l.length; i++) { const a = 1 - (now - l[i][2]) / TRAIL; if (a <= 0) continue; v = Math.min(a, v + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) / 130); /* it swells gradually, also after a pause */ const w = Math.min(N - 1, Math.floor(v * N)); if (w !== was) { D[w] += `M${l[i - 1][0].toFixed(1)} ${l[i - 1][1].toFixed(1)}`; was = w; } D[w] += `L${l[i][0].toFixed(1)} ${l[i][1].toFixed(1)}`; }
        D.forEach((d, i) => { if (e.a.p[i].D !== d) { e.a.p[i].D = d; e.a.p[i].setAttribute('d', d); e.b.p[i].setAttribute('d', d); } });
        for (const q of e.d) { q.style.display = show ? '' : 'none'; q.setAttribute('cx', X); q.setAttribute('cy', Y); }
        const nm = show && u !== 'me' ? t.p?.name || '' : ''; if (e.nm !== nm) { e.nm = nm; e.name.textContent = nm; e.name.style.display = nm ? '' : 'none'; } if (nm) e.name.style.transform = `translate(${+X + 14}px,${+Y + 9}px)`;
        if (show) on.push(u === 'me' ? 'me' : t.p?.name);
      }
      el.dataset.on = on.join(','); el.dataset.trail = n; if (Object.keys(T).length) raf = requestAnimationFrame(frame);
    };
    tick.current = feed; store.laserSubs.add(feed); feed(); return () => { store.laserSubs.delete(feed); cancelAnimationFrame(raf); };
  }, [store]);
  return <div ref={ref} class="lasers" aria-hidden="true" />;
}
function Minimap({ L, cam, vp, reg, go, live }) {
  const f = useForce(); useEffect(() => { reg(f); return () => reg(() => {}); }, []);
  const pad = 60, W = L.w + pad * 2, H = Math.max(L.h, 320) + pad * 2, c = cam.current, vw = vp.current?.clientWidth || 1, vh = vp.current?.clientHeight || 1, svg = useRef();
  const hit = e => { if (e.type === 'pointermove' && !e.buttons) return; const b = svg.current.getBoundingClientRect(), k = Math.min(b.width / W, b.height / H), ox = (b.width - W * k) / 2, oy = (b.height - H * k) / 2; go((e.clientX - b.left - ox) / k - pad, (e.clientY - b.top - oy) / k - pad); };
  return <svg ref={svg} class="minimap panel" viewBox={`${-pad} ${-pad} ${W} ${H}`} onPointerDown={hit} onPointerMove={hit} role="img" aria-label="Minimap">
    {Object.values(L.at).map(r => <rect key={r.c.id} x={r.x} y={r.y} width={r.w} height={r.h} rx="10" class={'m ' + (r.c.tone || '')} style={live[r.c.id] ? { stroke: live[r.c.id].color, strokeWidth: 22 } : null} />)}
    <rect class="mv" x={-c.x / c.k} y={-c.y / c.k} width={vw / c.k} height={vh / c.k} rx="14" />
  </svg>;
}
