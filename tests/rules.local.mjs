// Quick check without Java or a network. The emulator run (rules.emulator.mjs) is the one that counts.
import { createRequire } from 'node:module';
import { cases, at } from './cases.mjs';
const require = createRequire(import.meta.url), T = require('targaryen'), rules = require('../database.rules.json');
// The quick checker cannot add up on its own, so sums are worked out here first.
const solve = (v, old) => (v && typeof v === 'object' ? (v['.sv']?.increment != null ? (typeof old === 'number' ? old : 0) + v['.sv'].increment : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, solve(x, old?.[k])]))) : v), look = (o, p) => p.split('/').filter(Boolean).reduce((a, k) => a?.[k], o);
let bad = 0;
for (const [name, state, who, op, path, value, want] of cases) {
  const now = Date.now(), db = T.database(rules, at(state, now), now).as(who && { uid: who });
  const r = op === 'read' ? db.read(path, { now }) : op === 'set' ? db.write(path, at(value, now), { now }) : db.update(path || '/', Object.fromEntries(Object.entries(at(value, now)).map(([k, v]) => [k, solve(v, look(at(state, now), path + '/' + k))])), { now });
  if (r.allowed !== want) { bad++; console.log('FAIL', name, '- expected', want, 'got', r.allowed, bad < 4 ? r.info?.slice?.(0, 1500) : ''); }
}
console.log(`${cases.length - bad} of ${cases.length} passed (local checker)`); process.exit(bad ? 1 : 0);
