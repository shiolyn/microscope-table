// The list of changes: what gets a line, what is gathered, what can be put back.
import assert from 'node:assert/strict';
import { diff, merge, quiet, restore, overflow, lostMedia } from '../src/history.js';
import { applyPatch } from '../src/tree.js';
const g = { mode: 'table', periods: { p: { title: 'P', ord: 1 } }, events: { e: { title: 'E', period: 'p', ord: 1 } }, scenes: { s: { question: 'Q', event: 'e', status: 'playing', ord: 1 } }, codex: { c: { name: 'C', body: '<p>1</p>', media: { m: { type: 'image' } } } }, players: { a: { name: 'A' }, b: { name: 'B' } }, hostUid: 'a', settings: {}, turn: { i: 0 } };
const at = (patch, s = g) => diff(s, patch);
assert.equal(at({ 'turn/i': 1 }), null); assert.equal(at({ 'chat/x': { t: 'hi' } }), null); assert.equal(at({ 'scenes/s/log/x': { t: 'hi' } }), null); assert.equal(at({ 'notes/n/x': 4 }, { ...g, notes: { n: { type: 'pen', x: 1 } } }), null);
assert.deepEqual(at({ 'events/n': { title: 'New', period: 'p' }, 'turn/made/n': true }).items, [{ t: 'event', a: 'add', id: 'n', n: 'New' }]);
assert.deepEqual(at({ 'events/e/title': 'F' }), { items: [{ t: 'event', a: 'edit', id: 'e', n: 'F', f: ['title'], s: ['E', 'F'] }], more: undefined, p: { 'events/e/title': { o: 'E', n: 'F' } } });
assert.equal(at({ 'events/e/title': 'E' }), null); assert.equal(at({ 'scenes/s/status': 'done', 'scenes/s/answer': 'yes' }).items[0].a, 'end');
assert.equal(at({ hostUid: 'b', 'managers/a': true, 'managers/b': null }).items.length, 1);
// pictures and videos get a line of their own kind; the log of a finished Scene counts
const pic = at({ 'codex/c/media/x': { type: 'video', url: 'https://a' } }); assert.deepEqual(pic.items, [{ t: 'entry', a: 'media', id: 'c', n: 'C', x: 'video' }]); assert.ok(!quiet(pic)); assert.equal(at({ 'codex/c/media/m': null }).items[0].a, 'unmedia'); assert.deepEqual(applyPatch(applyPatch(g, { 'codex/c/media/m': null }), restore(applyPatch(g, { 'codex/c/media/m': null }), at({ 'codex/c/media/m': null }).p).patch), g);
const over = { ...g, scenes: { s: { ...g.scenes.s, status: 'done', log: { l: { t: 'a' } } } } }, cor = at({ 'scenes/s/log/l/t': 'b' }, over); assert.equal(cor.items[0].a, 'log'); assert.deepEqual(applyPatch(applyPatch(over, { 'scenes/s/log/l/t': 'b' }), restore(applyPatch(over, { 'scenes/s/log/l/t': 'b' }), cor.p).patch), over);
// typing
const one = at({ 'events/e/title': 'Ex' }), two = diff(applyPatch(g, { 'events/e/title': 'Ex' }), { 'events/e/title': 'Exa' }), m = merge(one, two);
assert.ok(quiet(one)); assert.deepEqual(m.p, { 'events/e/title': { o: 'E', n: 'Exa' } }); assert.deepEqual(m.items[0].s, ['E', 'Exa']); assert.equal(merge(one, at({ 'events/e/desc': 'x' })), null);
assert.ok(merge(one, diff(applyPatch(g, { 'events/e/title': 'Ex' }), { 'events/e/title': 'E' })).none); assert.ok(!quiet(at({ 'codex/c/body': '<p>2</p>' })));
// back again: every deletion and edit returns to exactly the same state
for (const patch of [{ 'events/e': null, 'scenes/s': null }, { 'periods/p': null, 'events/e': null, 'scenes/s': null }, { 'codex/c': null }, { 'codex/c/body': '<p>2</p>', 'codex/c/desc': 'new' }, { bigPicture: 'x' }]) {
  const e = at(patch), after = applyPatch(g, patch), r = restore(after, JSON.parse(JSON.stringify(e.p))), back = applyPatch(after, r.patch);
  assert.deepEqual(r.needs, []); assert.deepEqual(back, patch['scenes/s'] === null ? { ...g, scenes: { s: { ...g.scenes.s, status: 'moot' } } } : g);
}
assert.deepEqual(restore({ ...g, events: {}, periods: {} }, { 'events/e': { o: g.events.e } }).needs, ['period']); assert.deepEqual(restore({ ...g, events: {} }, { 'events/e/title': { o: 'a', n: 'b' } }).gone, ['event']); assert.deepEqual(restore(g, { 'events/e/title': { o: 'Old', n: 'Other' } }).clash, ['title']);
// what is let go
const line = (i, f) => ({ id: 'l' + i, d: true, items: [{ t: 'entry', a: 'edit', id: 'c', f: [f] }] });
const o = overflow([...Array.from({ length: 25 }, (_, i) => line(i, 'body')), ...Array.from({ length: 1000 }, (_, i) => line(100 + i, 'name'))]);
assert.equal(o.drop.length, 25); assert.deepEqual(o.slim.map(x => x.id), ['l20', 'l21', 'l22', 'l23', 'l24']);
assert.deepEqual(lostMedia({ codex: {} }, at({ 'codex/c': null }).p), ['m']); assert.deepEqual(lostMedia(g, at({ 'codex/c': null }).p), []);
console.log('List of changes: passed');
