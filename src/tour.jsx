// A look around the site on a table that is only an example. The real table waits behind it and stays connected.
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-preact';
import { Ctx, useForce, makeUi } from './core.jsx';
import { calm } from './motion.jsx';
import { lesson, openLesson, DemoStore } from './lesson.js';
import { useCall, Call } from './learn.jsx';
import { openForm } from './forms.jsx';
import { Table } from './table.jsx';

const clear = { view: 'canvas', level: 'chronicle', sel: null, panel: null, trace: '', entry: null };
const small = () => innerWidth <= 900;
const STOPS = [
  { at: '.tabs', title: 'Three ways to look at the history', text: 'Canvas is the table with the cards. Timeline puts everything in rows. Worldbuilding holds the people, places and things. On the Canvas you also choose how close you look: whole ages, all cards, or one Scene on the Stage.' },
  { at: '.dock', go: { sel: 'breaks', left: false }, title: 'Click a card to read it', text: 'Here is everything about the card: what happens, why it is Light or Dark, and who and what is in it. The pencil changes it. On a Period you also find the button that turns it into a new game.' },
  { at: '.leftcol .panel.left', small: '.leftcol', go: { left: true, trace: 'f:f1' }, title: 'The Compass', text: 'The Palette, the Legacies and all earlier Focuses. Click a Focus or a Legacy, and only its cards stay lit. That is what you see here.' },
  { at: '.bmid', go: { left: false }, title: 'Whose turn is it?', text: 'The small bar tells what comes next and has the button for it. Below it sit the players. Click the turn order to see the whole round.' },
  { at: '.tools', title: 'Your tools', text: 'New cards start here. The others are for drawing, arrows, texts and notes. A note is only yours until you show it to the table.' },
  { at: '.dock', form: true, title: 'Writing a card', text: 'You write it down here, and the others see it only when you add it. The small icon next to the X opens a wide page, where you can drag the card to its place.', smallText: 'You write it down here, and the others see it only when you add it.' },
  { at: '.timeline', go: { view: 'timeline' }, title: 'Timeline', text: 'The same cards in three rows: Periods, Events and Scenes. Good for finding your way in a long history.' },
  { at: '.codex', go: { view: 'codex' }, title: 'Worldbuilding', text: 'Everybody writes these pages, also between sessions. When a name from here stands on a card, the two are linked on their own.' },
  { at: '.topacts', title: 'Everything else', text: 'The notebook, the latest changes, the search, the export, the rules booklet, the theme and your settings. The tutorial and this tour are in the rules booklet.', smallText: 'Behind this button: the notebook, the latest changes, the search, the export, the rules booklet and your settings. The tutorial and this tour are in the rules booklet.' },
];
export function Tour({ theme, flip }) {
  const force = useForce(), [ctx] = useState(() => ({ store: new DemoStore(), ui: makeUi(), leave() {} })), [i, set] = useState(0), [r, setR] = useState(null), tip = useRef(), next = useRef(), call = useCall(), s = STOPS[i], last = i === STOPS.length - 1, out = () => openLesson(null);
  useEffect(() => { const a = ctx.store.sub(force), b = ctx.ui.sub(force); document.fonts?.ready.then(() => { ctx.fonts = 1; force(); }); return () => { a(); b(); document.title = 'Microscope'; }; }, []);
  useLayoutEffect(() => { // the table takes the shape this stop needs, and the frame follows once things rest
    ctx.store.act = null; ctx.ui.set({ ...clear, left: !small(), ...s.go, ...(small() && !s.go?.left && { left: false }) }); if (s.form) openForm(ctx, 'event', { period: 'guild' });
    if (ctx.cam?.current && !s.go?.sel && !s.form) { Object.assign(ctx.cam.current, { auto: true, sig: null }); force(); } // the cards stand in the middle again
    const look = () => { const q = (small() && s.small) || s.at, e = document.querySelector('.tourtable ' + q); if (!e) return setR(null); let b = e.getBoundingClientRect(); if (q === '.bmid' || q === '.leftcol') { const k = [...e.querySelectorAll(':scope>.panel')].map(x => x.getBoundingClientRect()).filter(x => x.width); if (k.length) b = { left: Math.min(...k.map(x => x.left)), top: Math.min(...k.map(x => x.top)), right: Math.max(...k.map(x => x.right)), bottom: Math.max(...k.map(x => x.bottom)) }; } setR({ x: Math.max(4, b.left - 7), y: Math.max(4, b.top - 7), r: Math.min(innerWidth - 4, b.right + 7), b: Math.min(innerHeight - 4, b.bottom + 7) }); };
    look(); const ts = [60, 420, 900].map(t => setTimeout(look, calm() ? Math.min(t, 200) : t)); addEventListener('resize', look); return () => { ts.forEach(clearTimeout); removeEventListener('resize', look); };
  }, [i]);
  useLayoutEffect(() => { // the text stands where there is most room beside the frame, and never leaves the screen
    const e = tip.current; if (!e) return; const w = e.offsetWidth, h = e.offsetHeight, W = innerWidth, H = innerHeight, g = 14; if (!r) { e.style.left = (W - w) / 2 + 'px'; e.style.top = (H - h) / 2 + 'px'; return; }
    const mx = Math.max(12, Math.min(W - w - 12, (r.x + r.r - w) / 2)), my = Math.max(12, Math.min(H - h - 12, (r.y + r.b - h) / 2)), [x, y] = H - r.b >= h + g + 8 ? [mx, r.b + g] : r.y >= h + g + 8 ? [mx, r.y - h - g] : r.x >= w + g + 8 ? [r.x - w - g, my] : W - r.r >= w + g + 8 ? [r.r + g, my] : [mx, H - h - 24];
    e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px';
  });
  useEffect(() => { next.current?.focus({ preventScroll: true }); }, [i]);
  useEffect(() => { const k = e => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') return; e.stopPropagation(); if (e.key === 'Escape') out(); else if (e.key === 'ArrowRight') set(x => Math.min(STOPS.length - 1, x + 1)); else if (e.key === 'ArrowLeft') set(x => Math.max(0, x - 1)); }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true); }, []);
  return <><div class="tourtable" inert><Ctx.Provider value={ctx}><Table theme={theme} flip={flip} /></Ctx.Provider></div>
    <div class="tour" role="dialog" aria-modal="true" aria-label="A look around the site">{r ? <i class="tframe" style={{ left: r.x, top: r.y, width: r.r - r.x, height: r.b - r.y }} /> : <i class="tframe none" />}
      <div class="panel ttip" ref={tip}><header><h3 class="serif">{s.title}</h3><button class="icon ghost" aria-label="Close" title="End the tour" onClick={out}><X /></button></header><p>{(small() && s.smallText) || s.text}</p><Call text={call} />
        <div class="row"><small>{i + 1} / {STOPS.length}</small><span class="grow" />{i > 0 && <button class="btn mini" onClick={() => set(i - 1)}><ArrowLeft />Back</button>}{last ? <button class="btn mini primary" ref={next} onClick={out}><Check />{lesson.store ? 'Go to the table' : 'Done'}</button> : <button class="btn mini primary" ref={next} onClick={() => set(i + 1)}>Next<ArrowRight /></button>}</div></div></div></>;
}
