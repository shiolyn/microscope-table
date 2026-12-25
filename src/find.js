// Search over one history. Pure logic, so it can be tested without a page.
import * as M from './model.js';
import { loc } from './i18n.js';

const strip = h => String(h || '').replace(/<(br|\/p|\/li|\/h2|\/h3|\/blockquote)[^>]*>/g, ' \n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
/** Folds text letter by letter and remembers where each letter came from, so a hit can be marked in the original. */
export function foldMap(s) { let f = ''; const at = []; let i = 0; for (const c of String(s || '')) { const x = M.fold(c); for (let k = 0; k < x.length; k++) at.push(i); f += x; i += c.length; } at.push(i); return { f, at }; }

/** Everything that can be found: { kind, id, name, parts: [[field, text]], ... }. The first part is the name of the thing. */
export function docs(g, mine = {}) {
  const o = [], add = (kind, id, parts, more) => { const p = parts.filter(x => x[1]); p.length && o.push({ kind, id, name: String(parts[0][1] || ''), parts: p.map(([k, v]) => [k, String(v)]), ...more }); };
  for (const c of M.allCards(g)) {
    const up = c.type === 'event' ? g.periods?.[c.period]?.title : c.type === 'scene' ? g.events?.[c.event]?.title : '';
    if (c.type !== 'scene') add(c.type, c.id, [['title', c.title], ['desc', c.desc], ['why', c.why], ['link', c.link]], { tone: c.tone, up });
    else {
      add('scene', c.id, [['question', c.question], ['answer', c.answer], ['setting', c.setting], ['text', c.text], ...M.vals(c.facts).map(f => ['fact', f.t]), ...M.vals(c.chars).flatMap(x => [['char', x.name], ['char', x.desc], ['thought', x.thought]]), ['why', c.why], ['link', c.link]], { tone: c.tone, up });
      for (const l of M.sorted(c.log, 'at')) add('line', l.id, [['line', l.t]], { scene: c.id, who: l.name || g.players?.[l.by]?.name, up: c.question });
      for (const n of M.sorted(c.notes, 'at')) add('line', n.id, [['note', n.t]], { scene: c.id, note: true, who: g.players?.[n.by]?.name, up: c.question });
    }
  }
  for (const e of M.vals(g.codex).sort((a, b) => a.name.localeCompare(b.name))) add('entry', e.id, [['name', e.name], ['aka', e.aka], ['role', e.role], ['group', e.group && loc(e.group)], ['desc', e.desc], ...M.sorted(e.traits, 'n').map(x => ['trait', `${loc(x.k)}: ${x.v}`]), ['body', strip(e.body)], ...M.vals(e.media).map(m => ['media', m.name])], { cat: e.cat });
  for (const [set, own] of [[g.notes, false], [mine, true]]) for (const n of M.sorted(set, 'at')) if (n.t) add('note', n.id, [['note', n.t]], { own, who: g.players?.[n.by]?.name });
  for (const f of M.sorted(g.focuses, 'at')) add('focus', f.id, [['focus', f.text]], { who: g.players?.[f.by]?.name });
  for (const l of M.legs(g)) add('legacy', l.id, [['legacy', l.text]], { who: g.players?.[l.by]?.name });
  for (const n of M.sorted(g.book, 'at')) add('book', n.id, [['note', n.t]], { who: g.players?.[n.by]?.name });
  for (const p of M.vals(g.palette)) add('palette', p.id, [['palette', p.text]], { side: p.side });
  for (const c of M.sorted(g.chat, 'at').reverse()) add('chat', c.id, [['chat', c.t]], { who: g.players?.[c.by]?.name });
  return o;
}
const wordStart = (f, i) => i === 0 || !/[\p{L}\p{N}]/u.test(f[i - 1]);
/** All words have to appear somewhere in the thing. Names count more than texts, and the start of a word more than its middle. */
export function find(list, query) {
  const ws = [...new Set(M.fold(query).split(/\s+/).filter(Boolean))]; if (!ws.length) return [];
  const out = [];
  for (const d of list) {
    const F = (d.f ||= d.parts.map(([, t]) => M.fold(t))); let score = 0, best = -1, ok = true, bestN = 0;
    for (const w of ws) { let s = 0; F.forEach((f, k) => { const i = f.indexOf(w); if (i < 0) return; const v = (k ? 1 : 6) + (wordStart(f, i) ? 2 : 0) + (!k && i === 0 ? 3 : 0); if (v > s) s = v; }); if (!s) { ok = false; break; } score += s; }
    if (!ok) continue;
    F.forEach((f, k) => { const n = ws.filter(w => f.includes(w)).length + (k ? 0 : 0.5); if (n > bestN) { bestN = n; best = k; } });
    out.push({ ...d, score, hit: best, ws });
  }
  return out.sort((a, b) => b.score - a.score);
}
/** Cuts the text around the first hit: [[text, marked], ...]. */
export function snippet(text, ws, n = 120) {
  const t = String(text).replace(/\s+/g, ' ').trim(), { f, at } = foldMap(t), hits = [];
  for (const w of ws) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + w.length)) hits.push([at[i], at[i + w.length]]);
  hits.sort((a, b) => a[0] - b[0]); const first = hits[0]?.[0] ?? 0; let from = t.length <= n ? 0 : Math.max(0, first - Math.round(n / 3)); if (from) { const s = t.indexOf(' ', from); if (s > 0 && s < first) from = s + 1; }
  const to = Math.min(t.length, from + n), o = []; let p = from; if (from) o.push(['… ', false]);
  for (const [a, b] of hits) { if (a < p || a >= to) continue; if (a > p) o.push([t.slice(p, a), false]); o.push([t.slice(a, Math.min(b, to)), true]); p = Math.min(b, to); }
  if (p < to) o.push([t.slice(p, to), false]); if (to < t.length) o.push([' …', false]); return o;
}
