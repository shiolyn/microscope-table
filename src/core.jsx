import { createContext } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef, useState, useReducer } from 'preact/hooks';
import { ls, siteUrl } from './store.js';
import { Dices, Moon, Sun, X, UserRound, MapPin, Gem, Flag, ScrollText, ChevronDown } from 'lucide-preact';
import * as M from './model.js';
import { lang } from './i18n.js';
import { Box, crossfade, calm } from './motion.jsx';

export const Ctx = createContext(null);
export const useT = () => useContext(Ctx);
export const useForce = () => useReducer(x => x + 1, 0)[1];

// ---------- interface state (never synced) ----------
export function makeUi() {
  const subs = new Set();
  const u = {
    s: { view: 'canvas', level: 'chronicle', sel: null, panel: null, tool: 'select', left: innerWidth > 900, chat: false, oracle: false, dlg: null, entry: null, cat: 'all', codexForm: null, trail: [], arrow: ls.get('arrow', 'dash'), trace: '', focusOn: null, lastSeenChat: Date.now(), hist: false, book: false, aside: null, wide: false, media: false, changesOf: null, viewer: null, laser: ls.get('laser', 'dot'), picks: ls.get('picks', true) },
    set(p) { u.s = { ...u.s, ...p }; subs.forEach(f => f()); },
    sub(f) { subs.add(f); return () => subs.delete(f); },
  };
  return u;
}
// ---------- toasts ----------
let toastFn = () => {}; export const toast = (text, action) => toastFn({ id: Math.random(), text, action });
export function Toasts() {
  const [l, set] = useState([]);
  toastFn = t => { set(x => [...x.slice(-2), t]); setTimeout(() => set(x => x.filter(y => y.id !== t.id)), t.action ? 5500 : 4000); };
  return <div class="toasts" role="status">{l.map(t => <Box kind="pop" class="toast" key={t.id}><span>{t.text}</span>{t.action && <button onClick={() => { t.action[1](); set(x => x.filter(y => y.id !== t.id)); }}>{t.action[0]}</button>}</Box>)}</div>;
}
// ---------- confirm ----------
let askFn = null; export const ask = o => new Promise(r => askFn({ ...o, r }));
export function Asker() {
  const [q, set] = useState(null); askFn = set;
  if (!q) return null;
  const done = v => { set(null); q.r(v); };
  return <Modal title={q.title} onClose={() => done(false)} small>
    {q.lines?.map(l => <p key={l}>{l}</p>)}
    <div class="row end"><button class="btn" onClick={() => done(false)}>{q.no || 'Cancel'}</button>{q.yes && <button class={'btn ' + (q.danger ? 'danger' : 'primary')} autofocus onClick={() => done(true)}>{q.yes}</button>}</div>
  </Modal>;
}
export function Modal({ title, children, onClose, small, wide }) {
  const r = useRef();
  useEffect(() => {
    const prev = document.activeElement, k = e => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    (r.current.querySelector('[autofocus],input,textarea') || r.current).focus?.();
    addEventListener('keydown', k, true); return () => { removeEventListener('keydown', k, true); prev?.focus?.(); };
  }, []);
  return <Box kind="scrim" class="scrim" onPointerDown={e => e.target === e.currentTarget && onClose()}>
    <div class={'modal ' + (small ? 'small' : wide ? 'wide' : '')} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={r}>
      <header><h2>{title}</h2><button class="icon ghost" aria-label="Close" onClick={onClose}><X /></button></header>
      <div class="modal-body">{children}</div>
    </div></Box>;
}
// ---------- small pieces ----------
/** The moon on top of a Period: nearly full when it is Light, a thin crescent when it is Dark. */
export const Lune = ({ t }) => <svg class={'lune ' + (t || 'none')} viewBox="0 0 34 34" width="34" height="34" role="img" aria-label={t === 'dark' ? 'Dark' : t === 'light' ? 'Light' : 'No tone yet'}><circle cx="17" cy="17" r="14" />{t && <path d="M17 3A14 14 0 0 0 17 31A15 15 0 0 1 17 3Z" />}{t === 'dark' && <path class="edge" d="M15 4.5A15.6 15.6 0 0 0 15 29.5" />}</svg>;
/** What the player follows through the history: a page of the codex, the cards made for one Focus ("f:" and its id), or those of a Legacy ("l:" and its id). */
export const recalls = k => /^[fl]:/.test(k || '');
export function tracer(g, k) {
  if (!k) return null; const f = k.startsWith('f:') && g.focuses?.[k.slice(2)], l = k.startsWith('l:') && g.legacies?.[k.slice(2)], e = g.codex?.[k];
  if (l) { const ids = new Set(M.legacyCards(g, { ...l, id: k.slice(2) }).map(c => c.id)); return { legacy: k.slice(2), name: l.text, on: c => ids.has(c.id) }; }
  return f ? { focus: k.slice(2), name: f.text, on: c => c.focus === k.slice(2) } : e ? { name: e.name, on: c => M.entryOnCard({ ...e, id: k }, c) } : null;
}
const ICON = { characters: UserRound, locations: MapPin, artifacts: Gem, factions: Flag, lore: ScrollText };
export const CatIcon = ({ c }) => { const I = ICON[c]; return I ? <I /> : null; };
/** A part with a title that folds it away. Remembered on this device. */
export function Fold({ id, icon, title, n, cls = '', closed, children }) {
  const [shut, set] = useState(!!(ls.get('fold', {})[id] ?? closed)), flip = () => { ls.set('fold', { ...ls.get('fold', {}), [id]: shut ? 0 : 1 }); set(!shut); };
  return <div class={cls + (shut ? ' shut' : '')}><h5 class="foldh"><button aria-expanded={!shut} onClick={flip}>{icon}{title}{n != null && <small>{n}</small>}<ChevronDown class="chev" /></button></h5><div class="folds" inert={shut}><div>{children}</div></div></div>;
}
/** Why a card is Light or Dark, in the words of whoever chose it. */
export const Why = ({ c }) => (c.why ? <p class="why"><b>{c.tone === 'dark' ? 'Dark, because' : 'Light, because'}</b> {c.why}</p> : null);
export const WhyField = ({ tone, value, onInput }) => (tone ? <input class="whyin" value={value || ''} maxLength={240} aria-label="Why this tone" placeholder={tone === 'dark' ? 'Why is it Dark? (optional)' : 'Why is it Light? (optional)'} onInput={e => onInput(e.currentTarget.value)} /> : null);
export const Tone = ({ t, title }) => <i class={'tone ' + (t || 'none')} role="img" aria-label={t === 'dark' ? 'Dark' : t === 'light' ? 'Light' : 'No tone yet'} title={title} />;
export const Avatar = ({ p, size = 32, on, ring }) => <span class={'avatar' + (ring ? ' ring' : '') + (on === false ? ' off' : '')} style={{ '--c': p?.color || '#888', width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">{(p?.name || '?').trim().slice(0, 1).toLocaleUpperCase()}</span>;
export const Who = ({ p }) => <span class="who" style={{ '--c': p?.color || '#888' }}>{p?.name || 'Someone'}</span>;
export const Dots = () => <span class="dots" aria-hidden="true"><i /><i /><i /></span>;
export function Field({ label, hint, children, extra }) { return <label class="field"><span class="lab">{label}{extra}</span>{children}{hint && <small>{hint}</small>}</label>; }
export function Text({ value, onInput, area, rows = 3, ...p }) {
  const r = useRef();
  useEffect(() => { const e = r.current; if (area && e) { e.style.height = 'auto'; e.style.height = Math.min(e.scrollHeight + 2, 320) + 'px'; } }, [value]);
  return area ? <textarea ref={r} rows={rows} value={value || ''} onInput={e => onInput(e.currentTarget.value)} {...p} /> : <input ref={r} value={value || ''} onInput={e => onInput(e.currentTarget.value)} {...p} />;
}
/** Text that everyone can edit: keeps the local draft while focused, saves on blur or Enter. */
export function LiveText({ value, save, area, act, live, ...p }) {
  // The draft lives in a ref as well: leaving the field right after a keystroke must not use the text from before it.
  const { store } = useT(); const [v, show] = useState(null), cur = useRef(null), t = useRef(), set = x => { cur.current = x; show(x); }, type = x => { set(x); if (live) { clearTimeout(t.current); t.current = setTimeout(() => save(x.trim()), 300); } };
  const done = () => { clearTimeout(t.current); const d = cur.current; if (d != null && d.trim() !== (value || '')) save(d.trim()); set(null); if (act) store.setAct(null); };
  return <Text area={area} value={v ?? value ?? ''} onInput={type} onFocus={() => { if (cur.current == null) set(value || ''); act && store.setAct(act); }} onBlur={done} onKeyDown={e => { if (e.key === 'Enter' && !area) e.currentTarget.blur(); }} {...p} />;
}
/** A row of choices. The dark pill glides to the one that is chosen. */
export function Seg({ value, options, onChange, label, small }) {
  const box = useRef(), pill = useRef(), was = useRef(null);
  useLayoutEffect(() => {
    const b = box.current, p = pill.current, on = b.querySelector('button.on'), put = glide => { if (!on) { p.style.opacity = 0; return; } p.style.transition = glide && !calm() ? '' : 'none'; p.style.opacity = 1; p.style.width = on.offsetWidth + 'px'; p.style.height = on.offsetHeight + 'px'; p.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`; if (!glide) p.offsetWidth; };
    put(was.current != null && was.current !== value); was.current = value; if (!on) return; let first = true; const o = new ResizeObserver(() => { if (first) { first = false; return; } put(false); }); o.observe(b); o.observe(on); return () => o.disconnect();
  }, [value, options.length]);
  return <div class={'seg' + (small ? ' small' : '')} role="group" aria-label={label} ref={box}><i class="pill" ref={pill} aria-hidden="true" />{options.map(([k, l, icon]) => <button key={k} aria-pressed={value === k} class={value === k ? 'on' : ''} onClick={() => onChange(k)}>{icon}{l}</button>)}</div>;
}
export function TonePick({ value, onChange, oracle, mood = 5, onRoll }) {
  const [roll, set] = useState(null);
  return <div class="tonepick">
    <Seg label="Tone" value={value} onChange={v => { set(null); onChange(v); }} options={[['light', 'Light', <Tone t="light" />], ['dark', 'Dark', <Tone t="dark" />]]} />
    {oracle && <button class="btn" onClick={() => { const n = M.d(10); set(n); onChange(n <= mood ? 'light' : 'dark'); onRoll?.(n); }}><Dices />Roll d10</button>}
    {roll && <small class="rollnote">Rolled {roll}. {mood} or less is Light, so this is {roll <= mood ? 'Light' : 'Dark'}.</small>}
  </div>;
}
export function Chips({ items, onRemove, cls }) { return <div class="chips">{items.map(i => <span class={'chip ' + (i.cls || cls || '')} key={i.id}>{i.icon}{i.onClick ? <button class="chip-t" onClick={i.onClick}>{i.label}</button> : i.label}{onRemove && <button class="chip-x" aria-label={'Remove ' + i.label} onClick={() => onRemove(i.id)}><X /></button>}</span>)}</div>; }
export function AddLine({ placeholder, onAdd, button = 'Add', list, autofocus }) {
  const el = useRef(); useLayoutEffect(() => { autofocus && el.current.focus(); }, []);
  const [v, set] = useState(''); const go = () => { if (v.trim()) { onAdd(v.trim()); set(''); } };
  const id = useRef('l' + M.rid(5)).current;
  return <div class="addline"><input ref={el} value={v} list={list ? id : undefined} placeholder={placeholder} aria-label={placeholder} onInput={e => set(e.currentTarget.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }} />{list && <datalist id={id}>{list.map(x => <option value={x} key={x} />)}</datalist>}<button class="btn" disabled={!v.trim()} onClick={go}>{button}</button></div>;
}
export function useTheme() {
  const [t, set] = useState(() => ls.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => { document.documentElement.dataset.theme = t; ls.set('theme', t); document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'dark' ? '#1A1D23' : '#F5F2EB'); }, [t]);
  return [t, () => { const to = t === 'dark' ? 'light' : 'dark'; crossfade(() => { document.documentElement.dataset.theme = to; set(to); }); }];
}
export const ThemeIcon = ({ t }) => (t === 'dark' ? <Sun /> : <Moon />);

/** Who is working on what right now. Used for the live frames on every view. */
export function liveMap(store) {
  const g = store.game, m = {};
  const put = (id, p, label, kind) => { if (id && !m[id]) m[id] = { color: p?.color || 'var(--brass)', name: p?.name, label, kind }; };
  const acts = Object.entries(store.peers).filter(([u]) => u !== store.cid).map(([, v]) => v);
  if (store.act) acts.push({ pid: store.pid, act: store.act });
  for (const a of acts) if (a.act?.id) put(a.act.id, g.players?.[a.pid], a.pid === store.pid ? 'You are editing' : `${g.players?.[a.pid]?.name} is editing`, 'edit');
  const s = M.activeScene(g);
  if (s) {
    const b = { color: 'var(--glow)' };
    put(s.id, b, 'Being played', 'scene'); put(s.event, b, 'Scene in play', 'scene');
    M.vals(s.chars).forEach(c => c.codex && put(c.codex, b, 'On stage', 'scene'));
  }
  return m;
}
/** Which cards and pages the others have in front of them: { id: [{ name, color }] }. */
export function picks(store, ui) {
  const g = store.game, m = {}; if (store.kind !== 'cloud' || !ui.s.picks) return m;
  for (const [u, v] of Object.entries(store.peers)) { const p = g.players?.[v.pid]; if (u === store.cid || !v.sel || !p || v.pid === store.pid || v.act?.id === v.sel) continue; const l = (m[v.sel] ||= []); if (!l.some(x => x.id === v.pid)) l.push({ id: v.pid, name: p.name, color: p.color }); }
  return m;
}
export const Picks = ({ l }) => (l ? <span class="picks" aria-hidden="true">{l.slice(0, 3).map((p, i) => <i key={p.id} style={{ '--c': p.color, '--i': i }} />)}<em>{l.map(p => <b key={p.id} style={{ '--c': p.color }}>{p.name}</b>)}</em></span> : null);
/** Placeholders for cards somebody is writing. The text itself never leaves their device. */
export function ghosts(store) {
  const g = store.game, o = [];
  for (const [u, v] of Object.entries(store.peers)) if (u !== store.cid && v.act?.k === 'write' && ['period', 'event', 'scene'].includes(v.act.kind)) o.push({ ...v.act, p: { ...g.players?.[v.pid], id: v.pid } });
  if (store.act?.k === 'write') o.push({ ...store.act, p: store.me, mine: true });
  return o;
}
export const isTyping = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable;
export const plural = (n, w, many = w + 's') => `${n} ${n === 1 || lang === 'tr' ? w : many}`; // Turkish has no plural after a number
export const KIND = { period: 'Period', event: 'Event', scene: 'Scene' };

/** A box that keeps its size. Longer content scrolls inside, and its edges fade where there is more. */
export function Soft({ children, class: cls = '', row, tag: Tag = 'div' }) {
  const r = useRef(), upd = () => { const e = r.current; if (!e) return; const [p, v, f] = row ? [e.scrollLeft, e.clientWidth, e.scrollWidth] : [e.scrollTop, e.clientHeight, e.scrollHeight]; const more = f - v > (row ? 2 : Math.max(5, parseFloat(getComputedStyle(e).lineHeight) * 0.4 || 7)); /* letters like g and j reach a little below their line, and that is not "more to read" */ e.classList.toggle('more', more); e.classList.toggle('m0', more && p > 2); e.classList.toggle('m1', more && p + v < f - 2); };
  useEffect(() => { upd(); const o = new ResizeObserver(upd); o.observe(r.current); for (const c of r.current.children) o.observe(c); return () => o.disconnect(); }); // after every change, because the text may have grown
  useEffect(() => { if (!row) return; const e = r.current, w = v => { if (v.deltaX || v.shiftKey || v.target.closest('.soft:not(.softx)')?.matches('.m0,.m1') || e.scrollWidth <= e.clientWidth + 2) return; v.preventDefault(); e.scrollLeft += v.deltaY; }; e.addEventListener('wheel', w, { passive: false }); return () => e.removeEventListener('wheel', w); }, []);
  return <Tag class={'soft ' + (row ? 'softx ' : '') + cls} ref={r} onScroll={upd} tabIndex={-1}>{children}</Tag>;
}
export const LaserIcon = () => <svg class="lucide" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.9 17.3l6.2-6.2a1.5 1.5 0 0 1 2.1 0l1.7 1.7a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0l-1.7-1.7a1.5 1.5 0 0 1 0-2.1zM8.3 14.3l1.4 1.4M13.9 10.1l2.2-2.2" /><circle cx="18.3" cy="5.7" r="1.5" fill="currentColor" stroke="none" /><path d="M18.3 1.4v1.3M22.6 5.7h-1.3M21.3 2.7l-.9.9M15.3 2.7l.9.9M21.3 8.7l-.9-.9" /></svg>;
/** Small "are you sure" that opens right next to the button instead of covering the screen. */
export function Sure({ label, ask: q = 'Delete?', yes = 'Yes', onYes, children, cls = '' }) {
  const [on, set] = useState(false), r = useRef();
  useEffect(() => { if (!on) return; const t = setTimeout(() => set(false), 6000), f = e => { if (!r.current?.contains(e.target)) set(false); }; addEventListener('pointerdown', f); r.current.querySelector('button')?.focus(); return () => { clearTimeout(t); removeEventListener('pointerdown', f); }; }, [on]);
  return on ? <span class="sure" ref={r} role="alertdialog" aria-label={q}>{q}<button class="y" onClick={() => { set(false); onYes(); }}>{yes}</button><button onClick={() => set(false)}>No</button></span> : <button class={'icon ghost ' + cls} aria-label={label} title={label} onClick={() => set(true)}>{children}</button>;
}
/** Lets a floating panel be moved by its header. The place is remembered on this device. */
export function useDrag(key) {
  const ref = useRef(), [p, set] = useState(() => ls.get('pos:' + key)), off = innerWidth <= 900;
  const clamp = q => { const e = ref.current, w = e?.offsetWidth || 300, hh = e?.offsetHeight || 200; return { x: Math.max(6, Math.min(innerWidth - w - 6, q.x)), y: Math.max(6, Math.min(innerHeight - Math.min(hh, innerHeight - 60) - 6, q.y)) }; };
  useEffect(() => { const f = () => set(q => (q ? clamp(q) : q)); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const down = e => {
    if (off || e.button || e.target.closest('button')) return; const b = ref.current.getBoundingClientRect(), dx = e.clientX - b.left, dy = e.clientY - b.top; e.preventDefault(); let last;
    const move = v => set((last = clamp({ x: v.clientX - dx, y: v.clientY - dy }))), up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (last) ls.set('pos:' + key, last); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  return { ref, style: p && !off ? { left: p.x, top: p.y, right: 'auto', bottom: 'auto' } : null, down, reset: () => { set(null); ls.set('pos:' + key, null); } };
}
/** The line with a star at its end, as next to the big picture. */
export const Orn = ({ r, v }) => <i class={'orn' + (r ? ' r' : '') + (v ? ' v' : '')} aria-hidden="true" />;
export const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied.'); } catch { toast('Select the text and copy it by hand.'); } };
export const inviteUrl = code => siteUrl() + '#/t/' + code;
