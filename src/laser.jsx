import { useEffect, useRef } from 'preact/hooks';
import { useT } from './core.jsx';
/**
 * Laser pointers, drawn above the table and outside of Preact, so nothing else has to redraw. Drawn as SVG and not on a
 * full-size canvas: only the part around the pointer is painted again, which is a lot quicker without a good graphics card.
 *
 * "Trail" writes like a pen made of light: a white core in a glow of the player's colour. Nothing goes away while somebody
 * is still writing. After the last stroke it waits a moment (a new stroke in that time keeps everything), then all of it
 * fades together. "Dot" is a single point that follows the hand.
 *
 * A stroke is a list of [x, y, time to show it] in table coordinates. Points from others come in small parcels and are
 * played back at the pace they were made. What is finished is written into the drawing once, in pieces, and never touched again.
 */
export const HOLD = 750, FADE = 550;
const LAYERS = [['g1', 17], ['g2', 11], ['g3', 6.6], ['g4', 2.5]], PIECE = 40, NS = 'http://www.w3.org/2000/svg';
const f1 = n => Math.round(n * 10) / 10, soft = t => t * t * (3 - 2 * t);

export function Lasers({ mine, tick, cam }) {
  const { store } = useT(), ref = useRef();
  useEffect(() => {
    const T = {}, el = ref.current; let raf = 0, going = []; const seen = {}; // going: groups of strokes that are fading away
    const svg = (tag, to, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); to.append(e); return e; };
    const root = svg('svg', el, {}), world = svg('g', root, {}); let sig = '';
    const group = c => { const g = svg('g', world, { class: 'ltrail' }); g.style.setProperty('--c', c); return { g, L: LAYERS.map(([k]) => svg('g', g, { class: k })), strokes: [], end: null, drawn: 0 }; };
    const dot = () => { const g = svg('g', root, { class: 'ldotg' }); return { g, d: [svg('circle', g, { r: 13, class: 'halo' }), svg('circle', g, { r: 5.6 }), svg('circle', g, { r: 2.3, class: 'hot' })] }; };
    const tag = () => { const n = document.createElement('span'); n.className = 'lname'; el.append(n); return n; };
    const begin = (t, at) => { t.live = { p: [], end: null, at }; t.fresh = 1; };

    const feed = () => {
      const now = performance.now(), m = mine.current, there = {};
      if (m) { there.me = 1; const t = (T.me ||= {}); if (!t.live || t.live.end != null) begin(t, now); t.m = m.m; t.p = store.me; for (const q of m.pts.splice(0)) { const l = t.live.p.at(-1), k = cam.current.k; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) * k >= 1.2) t.live.p.push([q[0], q[1], now]); } }
      for (const u in store.lasers) {
        if (u === store.cid) continue; const l = store.lasers[u]; there[u] = 1; if (seen[u] === l.s + '.' + l.n) continue; const known = seen[u] !== undefined || !l.x; seen[u] = l.s + '.' + l.n; if (!known) continue; // left over from before this page was opened
        const t = (T[u] ||= {}), over = !t.live || t.live.end != null || t.k !== l.k, skip = !over && l.s === t.s + 1 ? +l.c || 0 : 0, d = Math.min(Math.max(+(skip || !l.c ? l.d : l.e) || 80, 16), 900), n = +l.n || 0;
        const a = String(l.p || '').split(',').map(Number), pts = []; for (let i = skip * 2; i + 1 < a.length && i < 220; i += 2) if (isFinite(a[i]) && isFinite(a[i + 1])) pts.push([a[i], a[i + 1]]);
        if (over && l.k === t.k && l.x) continue; if (over) t.lag = null; Object.assign(t, { k: l.k, s: l.s, m: l.m, p: store.game.players?.[u.split('_')[0]] });
        // Played by the clock of the sender, a moment later. The wait grows as soon as a parcel comes too late, and shrinks slowly while the connection is steady.
        const need = now - (n - d) + 12; t.lag = t.lag == null ? need + 60 : Math.max(need, t.lag - 2); if (t.lag > need + 500) t.lag = need + 60;
        if (over) { if (t.live && t.live.end == null) t.live.end = Math.max(now, t.live.p.at(-1)?.[2] || 0); begin(t, n - d + t.lag); }
        const P = t.live.p, last = P.at(-1), end = last ? last[2] : 0, from = Math.max(end, n - d + t.lag), span = Math.max(12, n + t.lag - from);
        if (last && pts.length && from - end > 30) P.push([last[0], last[1], from - 1]);
        pts.forEach((q, i) => P.push([q[0], q[1], from + (span * (i + (last ? 1 : 0))) / pts.length])); if (l.x) t.live.end = Math.max(now, P.at(-1)?.[2] || 0);
      }
      for (const u in T) if (!there[u] && T[u].live && T[u].live.end == null) T[u].live.end = Math.max(now, T[u].live.p.at(-1)?.[2] || 0);
      if (!raf && (Object.keys(T).length || going.length)) raf = requestAnimationFrame(frame);
    };
    /** Where the pointer is right now: between the last point that is due and the next one. */
    const head = (P, now) => { let i = P.length - 1; while (i > 0 && P[i][2] > now) i--; const a = P[i], b = P[i + 1]; if (!a || a[2] > now) return null; const f = b ? (now - a[2]) / (b[2] - a[2] || 1) : 0; return { i, x: b ? a[0] + (b[0] - a[0]) * f : a[0], y: b ? a[1] + (b[1] - a[1]) * f : a[1] }; };
    const put = (s, d) => { if (s.now !== d) { s.now = d; s.el.forEach(e => e.setAttribute('d', d)); } };
    /** Adds what is new of a stroke. The curve goes through the middles between the points, so it has no corners. */
    const draw = (G, s, now) => {
      const h = head(s.p, now); if (!h) return null; const P = s.p, piece = at => { s.el = G.L.map(g => svg('path', g, {})); s.d = `M${f1(at[0])} ${f1(at[1])}`; s.k = 0; s.now = ''; };
      if (!s.el) { piece(P[0]); s.i = 1; }
      while (s.i < h.i) { const a = P[s.i], b = P[s.i + 1], z = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s.d += `Q${f1(a[0])} ${f1(a[1])} ${f1(z[0])} ${f1(z[1])}`; s.i++; if (++s.k >= PIECE) { put(s, s.d); piece(z); } }
      const c = P[Math.min(s.i, h.i)]; put(s, s.d + (h.i ? `Q${f1(c[0])} ${f1(c[1])} ${f1(h.x)} ${f1(h.y)}` : `L${f1(h.x + 0.01)} ${f1(h.y)}`)); return h;
    };
    const frame = () => {
      raf = 0; const now = performance.now(), c = cam.current, on = [], s = `matrix(${c.k} 0 0 ${c.k} ${c.x} ${c.y})`; let n = 0; if (s !== sig) { sig = s; world.setAttribute('transform', s); }
      for (const u in T) {
        const t = T[u], l = t.live, col = t.p?.color || '#CF952F', trail = t.m === 'trail'; let h = null;
        if (trail) {
          if (t.dot) { t.dot.g.remove(); t.dot = null; }
          if (t.fresh) { t.fresh = 0; if (t.G && t.G.end != null && l.at > t.G.end + HOLD) { going.push(t.G); t.G = null; } t.G ||= group(col); t.G.end = null; t.G.strokes.push(l); }
          if (!t.G) { delete T[u]; continue; } for (const q of t.G.strokes) if (!q.done) { h = draw(t.G, q, now) || h; if (q.end != null && now >= q.end) q.done = 1; } if (l.end != null && now >= l.end) t.G.end = l.end; n += l.p.length;
          if (t.G.end != null && now > t.G.end + HOLD) { going.push(t.G); t.name?.remove(); delete T[u]; continue; }
        } else {
          t.fresh = 0; if (t.G) { going.push(t.G); t.G = null; } if (l.end != null && now >= l.end) { t.dot?.g.remove(); t.name?.remove(); delete T[u]; continue; }
          h = head(l.p, now); let k = 0; while (k < l.p.length - 2 && l.p[k + 1][2] < now - 200) k++; if (k) l.p.splice(0, k);
          if (h) { t.dot ||= dot(); t.dot.g.style.setProperty('--c', col); t.dot.g.setAttribute('transform', `translate(${f1(h.x * c.k + c.x)} ${f1(h.y * c.k + c.y)})`); }
        }
        const show = h && !(l.end != null && now >= l.end), nm = show && u !== 'me' ? t.p?.name || '' : ''; if (nm) t.name ||= tag();
        if (t.name) { if (t.nm !== nm) { t.nm = nm; t.name.textContent = nm; t.name.style.setProperty('--c', col); t.name.style.opacity = nm ? 1 : 0; } if (nm) t.name.style.transform = `translate(${f1(h.x * c.k + c.x + 14)}px,${f1(h.y * c.k + c.y + 9)}px)`; }
        if (show) on.push(u === 'me' ? 'me' : t.p?.name);
      }
      going = going.filter(G => { G.out ??= now; const f = (now - G.out) / FADE; if (f >= 1) { G.g.remove(); return false; } G.g.style.opacity = 1 - soft(f); return true; });
      el.dataset.on = on.join(','); el.dataset.trail = n; el.dataset.going = going.length; if (Object.keys(T).length || going.length) raf = requestAnimationFrame(frame);
    };
    tick.current = feed; store.laserSubs.add(feed); feed(); return () => { store.laserSubs.delete(feed); cancelAnimationFrame(raf); };
  }, [store]);
  return <div ref={ref} class="lasers" aria-hidden="true" />;
}
