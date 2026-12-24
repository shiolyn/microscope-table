// Who has to do with whom. Pure logic: the connections between worldbuilding pages, and where to draw them.
import * as M from './model.js';

export const KINDS = ['', 'warm', 'cold'];
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');
const pair = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
/** The connection made by hand between two pages, whichever of them holds it. */
export function relOf(g, a, b) {
  for (const [x, y] of [[a, b], [b, a]]) { const v = g.codex?.[x]?.with?.[y]; if (v) { const o = v === true ? {} : v; return { from: x, to: y, label: o.l || '', kind: KINDS.includes(o.k) ? o.k : '', one: !!o.d }; } }
  return null;
}
/** Saves a connection. `one` means it only goes from a to b. An old one between the same two is replaced. */
export function relPatch(g, a, b, { label, kind, one }, locked = () => false) {
  const old = relOf(g, a, b), at = one ? a : old && !locked(old.from) ? old.from : locked(a) && !locked(b) ? b : a, to = at === a ? b : a, l = (label || '').trim().slice(0, 60);
  return { [`codex/${at}/with/${to}`]: l || kind || one ? { ...(l && { l }), ...(kind && { k: kind }), ...(one && { d: 1 }) } : true, ...(old && old.from !== at ? { [`codex/${old.from}/with/${old.to}`]: null } : {}) };
}
export const relDrop = (g, a, b) => Object.fromEntries([[a, b], [b, a]].filter(([x, y]) => g.codex?.[x]?.with?.[y]).map(([x, y]) => [`codex/${x}/with/${y}`, null]));
/** Labels already used here, the most frequent first. */
export function labels(g) { const n = {}; for (const e of M.vals(g.codex)) for (const k in e.with || {}) { const l = e.with[k]?.l; if (l) n[l] = (n[l] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a]); }

/** All connections: made by hand, or found because two pages share a card or name each other. */
export function edges(g) {
  const o = {}, codex = g.codex || {}, get = (a, b) => (o[pair(a, b)] ||= { a, b, cards: 0, named: false, rel: null });
  for (const a in codex) for (const b in codex[a].with || {}) if (codex[b] && a !== b) { const e = get(a, b); if (!e.rel) { e.rel = relOf(g, a, b); e.a = e.rel.from; e.b = e.rel.to; } }
  for (const c of M.allCards(g)) {
    const on = new Set(Object.keys(c.links || {}).filter(k => codex[k])); M.vals(c.chars).forEach(x => x.codex && codex[x.codex] && on.add(x.codex));
    M.linkify(M.cardText(c), codex).forEach(x => x.id && on.add(x.id)); const l = [...on]; if (l.length > 14) continue; // a card that names everybody says little about any two of them
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) get(l[i], l[j]).cards++;
  }
  for (const a in codex) { const e = codex[a], t = [e.desc, strip(e.body), ...M.vals(e.traits).map(x => x.v)].filter(Boolean).join(' \n '); if (t) new Set(M.linkify(t, codex, a).map(x => x.id).filter(Boolean)).forEach(b => { get(a, b).named = true; }); }
  return Object.values(o);
}
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** Places the pages so that connected ones sit close together and nothing overlaps. Places in `have` stay as they are. The same input always gives the same picture. */
export function arrange(ids, es, have = {}) {
  const P = {}, on = new Set(ids), E = es.filter(e => on.has(e.a) && on.has(e.b)), deg = {}; E.forEach(e => { deg[e.a] = (deg[e.a] || 0) + 1; deg[e.b] = (deg[e.b] || 0) + 1; });
  const tied = ids.filter(i => deg[i] || have[i]), loose = ids.filter(i => !deg[i] && !have[i]), old = tied.filter(i => have[i]), fresh = tied.filter(i => !have[i]);
  old.forEach(i => (P[i] = { x: have[i][0], y: have[i][1] }));
  fresh.sort((a, b) => (deg[b] || 0) - (deg[a] || 0) || (a < b ? -1 : 1)).forEach((i, n) => { const near = E.filter(e => e.a === i || e.b === i).map(e => P[e.a === i ? e.b : e.a]).filter(Boolean), t = (hash(i) % 628) / 100, r = near.length ? 130 : 60 * Math.sqrt(n), c = near.length ? { x: near.reduce((s, p) => s + p.x, 0) / near.length, y: near.reduce((s, p) => s + p.y, 0) / near.length } : { x: 0, y: 0 }; P[i] = { x: c.x + Math.cos(t) * r, y: c.y + Math.sin(t) * r }; });
  const roomy = Math.min(1.7, Math.max(1, 1 + (tied.length - 24) / 60)); // many pages need more air between them, and a page that everybody mentions must not pull all of them on top of itself
  const pull = e => (e.rel ? 0.09 : 0.035 / Math.max(1, Math.sqrt(deg[e.a] * deg[e.b]) / 4));
  const move = fresh.map(i => P[i]), N = tied.map(i => P[i]), steps = fresh.length ? (tied.length > 160 ? 160 : 420) : 0;
  for (let s = 0; s < steps; s++) {
    const cool = 1 - s / steps, F = new Map(move.map(p => [p, [0, 0]]));
    for (const p of move) { const f = F.get(p); for (const q of N) { if (p === q) continue; let dx = p.x - q.x, dy = (p.y - q.y) * 1.25, d2 = dx * dx + dy * dy || 1; if (d2 > 640000) continue; const d = Math.sqrt(d2), k = (26000 * roomy * roomy) / d2 + (d < 150 * roomy ? (150 * roomy - d) * 0.32 : 0); f[0] += (dx / d) * k; f[1] += (dy / d) * k; } f[0] -= p.x * 0.012; f[1] -= p.y * (roomy > 1 ? 0.034 : 0.02); }
    for (const e of E) { const a = P[e.a], b = P[e.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, len = e.rel ? (e.rel.label ? 215 : 190) : 240, k = (d - len * (roomy > 1 && e.rel ? 1.1 : roomy)) * pull(e), fa = F.get(a), fb = F.get(b); if (fa) { fa[0] += (dx / d) * k; fa[1] += (dy / d) * k; } if (fb) { fb[0] -= (dx / d) * k; fb[1] -= (dy / d) * k; } }
    for (const [p, f] of F) { const m = Math.hypot(f[0], f[1]) || 1, c = Math.min(m, 4 + 34 * cool); p.x += (f[0] / m) * c; p.y += (f[1] / m) * c; }
  }
  // pages without any connection stand in rows below the rest
  const xs = Object.values(P), x0 = xs.length ? Math.min(...xs.map(p => p.x)) : 0, x1 = xs.length ? Math.max(...xs.map(p => p.x)) : 0, y1 = xs.length ? Math.max(...xs.map(p => p.y)) + 170 : 0, cols = Math.max(4, Math.min(9, Math.round((x1 - x0) / 130) || 6)), mid = (x0 + x1) / 2;
  loose.forEach((i, n) => { const row = Math.floor(n / cols), inRow = Math.min(cols, loose.length - row * cols); P[i] = { x: mid + ((n % cols) - (inRow - 1) / 2) * 130, y: y1 + row * 120, loose: true }; });
  return P;
}
