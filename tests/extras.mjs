// Search, turn alerts, backups and the relationship map.
import assert from 'node:assert/strict';
import * as M from '../src/model.js';
import { docs, find, snippet } from '../src/find.js';
import { waiting } from '../src/alerts.js';
import { keep } from '../src/backup.js';
import { edges, arrange, relOf, relPatch, relDrop } from '../src/graph.js';
import { applyPatch } from '../src/tree.js';
const P = { a: { name: 'Hale', ord: 1 }, b: { name: 'Cem', ord: 2 }, c: { name: 'Elif', ord: 3 } };
const g = { mode: 'table', phase: 'play', players: P, turn: { round: 1, lens: 'a', step: 'make', i: 0 }, periods: { p: { ord: 1, title: 'Kış' } }, events: { e: { ord: 1, period: 'p', title: 'IŞIK sönüyor', desc: '' } },
  scenes: { s: { ord: 1, event: 'e', question: 'Neden?', status: 'done', log: { l: { at: 1, t: 'Kraliçe İSOLDE geldi', by: 'a' } }, chars: { x: { name: 'Vance', codex: 'v' }, y: { name: 'Mina', codex: 'm' } } } }, notes: { n: { t: 'ortak not', by: 'a', at: 1 } },
  codex: { v: { name: 'Vance', cat: 'characters', body: '<p>Gemisi <b>Icarus</b>&amp;co</p>', with: { i: { l: 'kaptanı', d: 1 } } }, m: { name: 'Mina', cat: 'characters', with: { t: true } }, i: { name: 'Icarus', cat: 'artifacts' }, t: { name: 'Taemin', cat: 'characters', desc: 'Vance onun kardeşi' }, z: { name: 'Zed', cat: 'lore' } } };
// ----- search
const list = docs(g, { own: { t: 'gizli isik', by: 'a', at: 2 } }), kinds = q => find(list, q).map(x => x.kind + ':' + x.id);
assert.deepEqual(kinds('isolde'), ['line:l']); assert.deepEqual(kinds('ışık').sort(), ['event:e', 'note:own']); assert.equal(kinds('vance')[0], 'entry:v'); assert.deepEqual(kinds('gemisi icarus'), ['entry:v']); assert.deepEqual(kinds('yok böyle'), []); assert.deepEqual(kinds('  '), []);
assert.deepEqual(snippet('Kraliçe İSOLDE geldi', ['isolde']), [['Kraliçe ', false], ['İSOLDE', true], [' geldi', false]]);
for (let n = 0; n < 200; n++) { const t = Array.from({ length: 60 }, (_, i) => ['İzmir', 'ışık', 'ağaç', 'Ångström', '𝔘x', 'plain'][(i * 7 + n) % 6]).join(' '); const s = snippet(t, ['isik'], 40 + n); assert.ok(s.filter(x => x[1]).every(x => 'ışık'.startsWith(x[0]))); assert.ok(t.includes(s.filter(x => !/^… $|^ …$/.test(x[0])).map(x => x[0]).join(''))); }
// ----- whose turn
const w = (p, pid) => waiting({ ...g, ...p }, pid)?.k ?? null, sc = s => ({ activeScene: 's', scenes: { s: { ...g.scenes.s, maker: 'a', ...s } } });
assert.equal(w({}, 'a'), 'make'); assert.equal(w({}, 'b'), null); assert.equal(w({ turn: { round: 1, lens: 'a', step: 'make', i: 1 } }, 'b'), 'make'); assert.equal(w({ turn: { round: 1, lens: 'a', step: 'legacy' } }, 'c'), 'legacy');
assert.equal(waiting({ ...g, turn: { round: 1, lens: 'a', step: 'legacy' } }, 'c').id, waiting({ ...g, turn: { round: 1, lens: 'a', step: 'explore' } }, 'c').id);
assert.equal(w(sc({ status: 'cast', chars: {} }), 'c'), 'cast'); assert.equal(w(sc({ status: 'cast', chars: {} }), 'a'), null); assert.equal(w({ ...sc({ status: 'playing' }) }, 'a'), null);
assert.equal(w({ ...sc({ status: 'playing' }), push: { id: 'q', props: { a: { t: 'x' } } } }, 'b'), 'push'); assert.equal(w({ ...sc({ status: 'playing' }), push: { id: 'q', props: { a: { t: 'x' } } } }, 'a'), null);
assert.equal(w({ ...sc({ status: 'playing' }), push: { id: 'q', votingOpen: true, props: { a: { t: 'x' }, b: { t: 'y' } }, voted: { a: true } } }, 'b'), 'vote'); assert.equal(w({ mode: 'solo' }, 'a'), null); assert.equal(w({ phase: 'setup' }, 'a'), null);
// ----- backups: every ten minutes for 100 days must stay a short list that still reaches back
{ let l = []; const M10 = 600000, now0 = Date.UTC(2026, 0, 1); for (let i = 0; i < 100 * 144; i++) { const now = now0 + i * M10; l.push({ id: 'b' + i, at: now, why: i === 5 ? 'hand' : 'auto' }); if (i % 6 === 0 || i > 14390) { const ok = keep(l, now); l = l.filter(b => ok.has(b.id)); } }
  const last = now0 + 14399 * M10, age = l.map(b => (last - b.at) / 86400000).sort((a, b) => a - b); assert.ok(l.length > 30 && l.length < 60, 'kept ' + l.length); assert.equal(age[0], 0); assert.ok(age.some(a => a > 50 && a < 61), 'nothing from two months ago'); assert.ok(age.filter(a => a > 1 && a < 14).length >= 12); assert.ok(l.some(b => b.id === 'b5'), 'made by hand stays'); }
// ----- relationships
assert.deepEqual(relOf(g, 'i', 'v'), { from: 'v', to: 'i', label: 'kaptanı', kind: '', one: true }); assert.equal(relOf(g, 'v', 'z'), null);
const e = edges(g), has = (a, b) => e.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); assert.ok(has('v', 'i').rel && has('v', 'i').named); assert.equal(has('v', 'm').cards, 1); assert.ok(has('v', 't').named && !has('v', 't').rel); assert.ok(!has('z', 'v'));
let h = applyPatch(g, relPatch(g, 'i', 'v', { label: 'gemisi', kind: 'warm', one: true })); assert.deepEqual(relOf(h, 'v', 'i'), { from: 'i', to: 'v', label: 'gemisi', kind: 'warm', one: true }); assert.ok(!h.codex.v.with?.i); h = applyPatch(h, relDrop(h, 'v', 'i')); assert.equal(relOf(h, 'v', 'i'), null);
assert.deepEqual(Object.keys(relPatch(g, 'v', 'z', { label: 'x' }, id => id === 'v')), ['codex/z/with/v']); // somebody has the page of v open
for (const n of [2, 12, 60]) { const ids = Array.from({ length: n }, (_, i) => 'k' + i), es = ids.slice(1).map((b, i) => ({ a: ids[Math.floor(i / 3)], b, rel: { label: 'x' } })), A = arrange(ids, es), B = arrange(ids, es); assert.deepEqual(A, B); let near = Infinity; ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { near = Math.min(near, Math.hypot(A[a].x - A[b].x, A[a].y - A[b].y)); })); assert.ok(near > 58, n + ' pages: ' + near); const fixed = arrange([...ids, 'new'], [...es, { a: 'k0', b: 'new' }], Object.fromEntries(ids.map(i => [i, [A[i].x, A[i].y]]))); ids.forEach(i => assert.deepEqual([fixed[i].x, fixed[i].y], [A[i].x, A[i].y])); assert.ok(Math.min(...ids.map(i => Math.hypot(fixed.new.x - A[i].x, fixed.new.y - A[i].y))) > 58, 'the new page sits on an old one'); }
// ----- a new game out of a Period
{
  const long = 'u'.repeat(28), o = { mode: 'table', phase: 'play', name: 'Eski oda', players: { [long]: { name: 'Hale', color: '#1', ord: 1 }, ['w'.repeat(28)]: { name: 'Cem', color: '#2', ord: 2 }, ['z'.repeat(28)]: { name: 'Elif', color: '#3', ord: 3 } }, palette: { y: { side: 'yes', text: 'büyü', pid: 'w'.repeat(28), at: 1 } },
    periods: { a: { ord: 0, bookend: 'start', title: 'İlk', tone: 'light' }, b: { ord: 5, title: 'Savaş', desc: 'Uzun sürdü', tone: 'dark', by: long }, c: { ord: 10000, bookend: 'end', title: 'Son', tone: 'dark' } },
    events: { e1: { period: 'b', ord: 1, title: 'Vance gelir', by: long, focus: 'f', legacy: 'l', link: 'x' }, e2: { period: 'b', ord: 2, title: 'Kapı kapanır', by: 'w'.repeat(28), links: { m: true, t: true } }, e3: { period: 'c', ord: 1, title: 'Tern uyur' } },
    scenes: { s1: { event: 'e1', ord: 1, question: 'Neden?', status: 'done', maker: long, chars: { x: { name: 'M', codex: 'm', pid: long } } }, s2: { event: 'e1', ord: 2, question: 'Şimdi?', status: 'playing' }, s3: { event: 'e2', ord: 1, question: 'Kim?', status: 'judge' } },
    codex: { v: { name: 'Vance', cat: 'characters', group: 'Tayfa', with: { m: true, t: { l: 'x' } } }, m: { name: 'Mina', cat: 'characters' }, t: { name: 'Tern', cat: 'locations', group: 'Yer' }, n: { name: 'Nobody', cat: 'lore' } }, groups: { characters: { g1: { name: 'Tayfa', ord: 1 }, g2: { name: 'Boş', ord: 2 } }, locations: { g3: { name: 'Yer', ord: 1 } } }, groupsSet: { characters: true, locations: true } }, was = JSON.stringify(o);
  const ends = { start: { title: 'Nasıl başladı', tone: 'light', events: ['e2'] }, end: { title: '', tone: 'dark', events: ['e1'] } };
  const { game: n, me } = M.spawnGame(o, { ends, from: ['b'], me: long, book: 'not' }), txt = JSON.stringify(n);
  assert.equal(JSON.stringify(o), was, 'the old game changed'); assert.ok(!/u{28}|w{28}|z{28}/.test(txt), 'an account id went along');
  assert.deepEqual([n.events.e1.period, n.events.e2.period, Object.keys(n.events).length, Object.keys(n.scenes)], ['end', 'start', 2, ['s1']]); for (const k of ['focus', 'legacy', 'link']) assert.equal(n.events.e1[k], undefined);
  assert.equal(n.bigPicture, 'Savaş'); assert.deepEqual(Object.keys(n.codex).sort(), ['m', 't', 'v']); assert.deepEqual(Object.keys(n.groups.characters), ['g1']); assert.deepEqual(M.periodsOf(n).map(p => [p.bookend, p.title, p.tone]), [['start', 'Nasıl başladı', 'light'], ['end', '', 'dark']]);
  assert.deepEqual(M.vals(n.players).map(p => [p.name, !!p.left]).sort(), [['Cem', true], ['Hale', false]]); assert.equal(n.events.e1.by, me); assert.equal(n.players[me].name, 'Hale'); assert.equal(M.vals(n.book)[0].by, me); assert.equal(M.vals(n.palette)[0].text, 'büyü');
  const bare = M.spawnGame(o, { ends: { ...ends, end: { ...ends.end, events: [] } }, from: ['b', 'c'], palette: false, pages: false }).game; assert.ok(!bare.codex && !bare.palette && !bare.groups); assert.deepEqual(bare.events.e2.links, {}); assert.equal(M.has(bare.scenes), false); assert.equal(bare.bigPicture, '');
}
console.log('Search, alerts, backups, relationships and a new game out of a Period: passed');
