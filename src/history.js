// The list of changes: works out what a change did, in a form that can be shown later and put back.
import { applyPatch, getPath } from './tree.js';
import { isLiveScene, vals } from './model.js';

const TYPE = { periods: 'period', events: 'event', scenes: 'scene', codex: 'entry', palette: 'palette', focuses: 'focus', legacies: 'legacy', notes: 'note' };
// Parts that change all the time while playing. The Scene itself keeps them, so the list stays readable.
const SKIP = { scenes: ['log', 'lean', 'notes', 'facts', 'chars', 'status', 'required', 'banned', 'at', 'by'], notes: ['a', 'x', 'y', 'ax', 'ay', 'end', 'cx', 'cy', 'at', 'private', 'color', 'line', 'rot'] };
const BIG = new Set(['body', 'cover', 'media']);
export const clip = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const nameOf = (t, x) => clip(t === 'scene' ? x.question : t === 'entry' ? x.name : t === 'note' ? x.type : ['palette', 'focus', 'legacy'].includes(t) ? x.text : x.title, 90);

/** What a patch does to a game: { items: short facts for the list, p: { path: { o: before, n: after } } }, or null when it is not worth a line. */
export function diff(g, patch) {
  const next = applyPatch(g, patch), items = [], p = {}, seen = new Set(), put = (path, o, n) => (p[path] = { ...(o != null && { o }), ...(n != null && { n }) });
  for (const path in patch) {
    const [root, id, sub] = path.split('/'), t = TYPE[root];
    if (t) for (const k of id ? [id] : Object.keys({ ...g[root], ...next[root] })) {
      const at = root + '/' + k; if (seen.has(at)) continue; seen.add(at);
      const b = g[root]?.[k], a = next[root]?.[k]; if (!b && !a) continue;
      if (!b) items.push({ t, a: 'add', id: k, n: nameOf(t, a), ...(a.side && { x: a.side }), ...(a.kind === 'dictated' && { x: 'dictated' }) });
      else if (!a) { items.push({ t, a: 'del', id: k, n: nameOf(t, b), ...(b.side && { x: b.side }) }); put(at, b); }
      else {
        if (root === 'codex') for (const m of new Set([...Object.keys(b.media || {}), ...Object.keys(a.media || {})])) { // one line per picture or video
          const x = b.media?.[m], y = a.media?.[m]; if (!!x === !!y) continue; put(`${at}/media/${m}`, x, y); items.push({ t, a: y ? 'media' : 'unmedia', id: k, n: nameOf(t, a), x: (y || x).type });
        }
        if (t === 'scene' && !isLiveScene(b) && !isLiveScene(a)) { // the log of a finished Scene is part of the history
          const ls = Object.keys({ ...b.log, ...a.log }).filter(x => !same(b.log?.[x], a.log?.[x])); ls.forEach(x => put(`${at}/log/${x}`, b.log?.[x], a.log?.[x])); if (ls.length) items.push({ t, a: 'log', id: k, n: nameOf(t, a) });
        }
        const f = Object.keys({ ...b, ...a }).filter(x => !SKIP[root]?.includes(x) && !(root === 'codex' && x === 'media') && !same(b[x], a[x])), ended = t === 'scene' && isLiveScene(b) && !isLiveScene(a);
        if (!f.length && !ended) continue; f.forEach(x => put(at + '/' + x, b[x], a[x]));
        const s = f.length === 1 && !BIG.has(f[0]) && [b[f[0]], a[f[0]]].every(v => v == null || typeof v === 'string') ? [clip(b[f[0]], 110), clip(a[f[0]], 110)] : null;
        items.push({ t, a: ended ? 'end' : 'edit', id: k, n: nameOf(t, a) || nameOf(t, b), f, ...(s && !ended && { s }) });
      }
    }
    else if (root === 'bigPicture') { if (same(g.bigPicture, next.bigPicture)) continue; put(path, g.bigPicture, next.bigPicture); items.push({ t: 'picture', a: 'edit', s: [clip(g.bigPicture, 110), clip(next.bigPicture, 110)] }); }
    else if (root === 'name') { if (same(g.name, next.name)) continue; items.push({ t: 'room', a: 'rename', n: next.name, s: [clip(g.name, 60), clip(next.name, 60)] }); }
    else if (root === 'phase' && next.phase === 'play' && g.phase !== 'play') items.push({ t: 'table', a: 'play' });
    else if (root === 'settings' && id && !same(g.settings?.[id], next.settings?.[id])) items.push({ t: 'settings', a: 'edit', id, s: [String(g.settings?.[id] ?? ''), String(next.settings?.[id] ?? '')] });
    else if (root === 'groups' && id && !same(g.groups?.[id], next.groups?.[id])) { put('groups/' + id, g.groups?.[id], next.groups?.[id]); items.push({ t: 'groups', a: 'edit', id }); }
    else if (root === 'players' && sub === 'name' && !same(getPath(g, path), getPath(next, path))) items.push({ t: 'player', a: 'rename', id, n: getPath(next, path), s: [getPath(g, path) || '', getPath(next, path)] });
    else if (root === 'managers' && id && !!g.managers?.[id] !== !!next.managers?.[id] && next.hostUid === g.hostUid) items.push({ t: 'player', a: next.managers?.[id] ? 'trust' : 'untrust', id, n: g.players?.[id]?.name || '' });
    else if (root === 'hostUid' && next.hostUid !== g.hostUid) items.push({ t: 'player', a: 'host', id: next.hostUid, n: g.players?.[next.hostUid]?.name || '' });
    else if (root === 'banned' && id && next.banned?.[id] && !g.banned?.[id]) items.push({ t: 'player', a: 'kick', id, n: g.players?.[id]?.name || '' });
    else if (root === 'session' && !id && !!g.session?.open !== !!next.session?.open) items.push({ t: 'session', a: next.session?.open ? 'start' : 'end' });
  }
  if (!items.length) return null;
  return { items: items.slice(0, 40), more: Math.max(0, items.length - 40) || undefined, p: Object.keys(p).length ? p : null };
}

/** Typing in a live field saves many times. Those become one line, from the first old text to the last new one. */
const key = e => JSON.stringify(e.items.map(i => [i.t, i.a, i.id, i.f]));
export const quiet = e => e.items.every(i => ['edit', 'rename'].includes(i.a) && !(i.f || []).some(f => BIG.has(f)));
export function merge(a, b) {
  if (key(a) !== key(b)) return null;
  const p = b.p && {}; for (const k in b.p) p[k] = { ...(a.p[k]?.o != null && { o: a.p[k].o }), ...(b.p[k].n != null && { n: b.p[k].n }) };
  const items = b.items.map((x, i) => (x.s ? { ...x, s: [a.items[i].s?.[0] ?? '', x.s[1]] } : x));
  const none = p ? Object.values(p).every(v => same(v.o, v.n)) : items.every(x => x.s && x.s[0] === x.s[1]);
  return { items, p, none };
}

/** The patch that puts the old state back, and what stands in its way. */
export function restore(g, p) {
  const patch = {}, gone = [], needs = [], clash = [];
  for (const path in p) {
    const [root, id, f] = path.split('/'), { o, n } = p[path];
    if (f && TYPE[root]) { if (!g[root]?.[id]) { gone.push(TYPE[root]); continue; } if (!same(getPath(g, path), n)) clash.push(f); if (!same(getPath(g, path), o)) patch[path] = o ?? null; continue; }
    if (TYPE[root]) { if (g[root]?.[id]) continue; patch[path] = root === 'scenes' && isLiveScene(o) ? { ...o, status: 'moot' } : o; continue; }
    if (!same(getPath(g, path), n)) clash.push(root); if (!same(getPath(g, path), o)) patch[path] = o ?? null;
  }
  for (const path in patch) { const [root, id, f] = path.split('/'), x = patch[path]; if (f || !x) continue; if (root === 'events' && !g.periods?.[x.period] && !patch['periods/' + x.period]) needs.push('period'); if (root === 'scenes' && !g.events?.[x.event] && !patch['events/' + x.event]) needs.push('event'); }
  return { patch, gone, needs, clash };
}
/** Pictures that only this old change still knows about. */
export function lostMedia(g, p) {
  const out = []; for (const path in p) { const [root, id, f, m] = path.split('/'), o = p[path].o; if (root !== 'codex' || !o) continue; const all = f ? (f === 'media' ? (m ? { [m]: o } : o) : {}) : o.media || {}; for (const k in all) if (!g.codex?.[id]?.media?.[k]) out.push(k); }
  return out;
}
export const LIMIT = 1000, VERSIONS = 20;
/** Newest first in, ids to drop out: everything beyond the last 1000 changes, and the texts of articles beyond their last 20 versions. */
export function overflow(list) {
  const drop = list.slice(LIMIT), n = {}, slim = [];
  for (const e of list.slice(0, LIMIT)) for (const i of e.items) if (i.t === 'entry' && i.a === 'edit' && i.f?.includes('body') && (n[i.id] = (n[i.id] || 0) + 1) > VERSIONS && e.d) { slim.push(e); break; }
  return { drop, slim };
}
export const people = g => vals(g.players);
