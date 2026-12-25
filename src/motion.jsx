// Soft movement for everything that opens, closes or changes places. Only position, size and opacity move, for a quarter
// of a second or so, which stays smooth without a good graphics card. People who switched animations off in their system get none.
import { useLayoutEffect, useRef } from 'preact/hooks';
import { ls } from './store.js';

export const EASE = 'cubic-bezier(.32,.72,0,1)', OUT = 'cubic-bezier(.4,0,.7,.2)';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
/** 'system' follows Windows or the phone, 'on' and 'off' decide for this site alone. Kept on this device. */
export const motionPref = () => ls.get('motion', 'system');
const still0 = () => { const p = motionPref(); return p === 'off' || (p !== 'on' && quiet.matches); }, mark = () => document.documentElement.toggleAttribute('data-calm', still0());
export const setMotion = v => { ls.set('motion', v); mark(); };
export const systemCalm = () => quiet.matches;
mark(); quiet.addEventListener?.('change', mark);
export const calm = () => still0() || document.hidden;
const small = () => innerWidth <= 900;
/** How each kind of thing looks before it is there: [that state, time to arrive, time to go]. */
const KIND = {
  dock: () => (small() ? [{ translate: '0 100%' }, 400, 240] : [{ opacity: 0, translate: '26px 0' }, 340, 190]),
  sheet: () => (small() ? [{ translate: '0 100%' }, 400, 240] : [{ opacity: 0, scale: 0.95, translate: '0 10px' }, 280, 160]),
  pop: () => [{ opacity: 0, scale: 0.94, translate: '0 6px' }, 260, 150],
  drop: () => [{ opacity: 0, scale: 0.96, translate: '0 -6px' }, 260, 150],
  scrim: () => [{ opacity: 0 }, 220, 190],
  stage: () => [{ opacity: 0, scale: 0.985 }, 300, 190],
  view: () => [{ opacity: 0 }, 260, 150],
  page: () => [{ opacity: 0, translate: '0 10px' }, 320, 150],
  rise: () => [{ opacity: 0, scale: 0.97, translate: '0 8px' }, 300, 0],
  unfold: () => [{ opacity: 0, translate: '0 -14px' }, 340, 170],
  fade: () => [{ opacity: 0 }, 220, 130],
};
const REST = { opacity: 1, scale: 1, translate: '0 0' };
let swaps = new Map(); // what has just left, so that whatever takes its place does not slide in as well

export function enter(el, kind) {
  if (!el || calm()) return; const [from, ms] = KIND[kind](), old = swaps.get(kind);
  if (kind === 'dock' && old) { old.swap = true; return; } // the old panel fades away on top of the new one
  el.animate([from, Object.fromEntries(Object.keys(from).map(k => [k, REST[k]]))], { duration: ms, easing: EASE });
}
/** Called right before Preact takes the element away. A still copy stays for a moment and goes softly. */
export function leave(el, kind) {
  if (!el?.isConnected || calm()) return; const box = el.getBoundingClientRect(); if ((!box.width && kind !== 'unfold') || !KIND[kind]()[2]) return; const c = still(el);
  const st = getComputedStyle(el), [to, , ms] = KIND[kind](), now = Object.fromEntries(Object.keys(to).map(k => [k, st[k] === 'none' ? REST[k] : st[k]]));
  if (!['absolute', 'fixed'].includes(st.position)) Object.assign(c.style, { position: 'absolute', left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: box.width + 'px', height: box.height + 'px', margin: 0 });
  el.after(c); keepScroll(el, c); const me = {}; swaps.set(kind, me); setTimeout(() => swaps.get(kind) === me && swaps.delete(kind), 60);
  queueMicrotask(() => { const a = c.animate(me.swap ? [{ opacity: 1 }, { opacity: 0 }] : [now, to], { duration: me.swap ? 170 : ms, easing: me.swap ? 'ease-out' : OUT, fill: 'forwards' }); a.onfinish = a.oncancel = () => c.remove(); setTimeout(() => c.remove(), ms + 400); });
}
/** A copy that only looks like the original: no clicks, no focus, no sound. */
export function still(el) {
  const c = el.cloneNode(true); c.querySelectorAll('iframe,video,audio').forEach(x => x.remove()); c.inert = true; c.setAttribute('aria-hidden', 'true'); c.classList.add('bye'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  const a = el.querySelectorAll('input,textarea,select'), b = c.querySelectorAll('input,textarea,select'); a.forEach((x, i) => { if (b[i] && x.type !== 'file') b[i].value = x.value; }); return c;
}
const keepScroll = (a, b) => { const x = [a, ...a.querySelectorAll('*')], y = [b, ...b.querySelectorAll('*')]; if (x.length !== y.length || x.length > 1500) return; const at = x.map(e => [e.scrollTop, e.scrollLeft]); at.forEach(([t, l], i) => { if (t) y[i].scrollTop = t; if (l) y[i].scrollLeft = l; }); };

/** Lets an element arrive and go softly. Gives back a ref for it. */
export function useMotion(kind, also) {
  const r = useRef(), set = useRef(e => { r.current = e; const o = set.also; if (o) typeof o === 'function' ? o(e) : (o.current = e); }).current; set.also = also;
  useLayoutEffect(() => { const el = r.current; if (!kind || !el) return; enter(el, kind); return () => leave(el, kind); }, []);
  return set;
}
/** Any box that opens and closes. `r` is an extra ref for whoever needs the element itself. */
export function Box({ kind, tag: T = 'div', r, children, ...p }) { return <T {...p} ref={useMotion(kind, r)}>{children}</T>; }

/** When `key` changes, children that move to another place glide there. */
export function useGlide(ref, key) {
  const was = useRef(new Map()), k = useRef(key), kids = () => [...(ref.current?.children || [])].filter(e => !e.classList.contains('bye'));
  useLayoutEffect(() => {
    const moved = k.current !== key; k.current = key;
    for (const e of kids()) { const x = e.getBoundingClientRect().left, o = was.current.get(e); if (moved && o != null && Math.abs(o - x) > 1 && !calm()) e.animate([{ translate: `${o - x}px 0` }, { translate: '0 0' }], { duration: 360, easing: EASE }); }
    was.current = new Map(kids().map(e => [e, e.getBoundingClientRect().left]));
  });
}
/** One frame turns into another one of a different size: the small tab grows into the panel, and back. */
export function useMorph(ref, key) {
  const was = useRef(null), k = useRef(key);
  useLayoutEffect(() => {
    const el = ref.current, old = was.current; if (!el) return; const b = el.getBoundingClientRect();
    if (k.current !== key && old?.copy && !calm() && !small()) {
      el.getAnimations().forEach(a => a.cancel()); const p = el.offsetParent.getBoundingClientRect(), f = r => ({ left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px', maxHeight: 'none', overflow: 'hidden' });
      const w = [...el.children].map(c => c.offsetWidth); // measured before anything moves, so that no line ever breaks on the way
      el.animate([f(old.box), f(b)], { duration: 380, easing: EASE }); [...el.children].forEach((c, i) => { c.style.width = w[i] + 'px'; const a = c.animate([{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); a.onfinish = a.oncancel = () => (c.style.width = ''); });
      const g = old.copy; Object.assign(g.style, { position: 'absolute', left: 0, top: 0, width: old.box.width + 'px', height: old.box.height + 'px', maxHeight: 'none', border: 0, background: 'none', boxShadow: 'none', zIndex: 1 }); el.append(g); g.scrollTop = old.top; const inner = g.querySelector('[data-scroll]'); if (inner) inner.scrollTop = old.inner; const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'forwards' }); a.onfinish = a.oncancel = () => g.remove();
    }
    k.current = key; was.current = { box: b };
  });
  /** To be called right before the change, while the old one is still there. */
  return () => { const el = ref.current; if (el) was.current = { box: el.getBoundingClientRect(), copy: still(el), top: el.scrollTop, inner: el.querySelector('[data-scroll]')?.scrollTop || 0 }; };
}
/** The whole page changes its colours at once, as one soft fade. */
export const crossfade = f => (document.startViewTransition && !calm() ? document.startViewTransition(f) : f());
