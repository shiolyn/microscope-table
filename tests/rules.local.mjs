// Quick check without Java or a network. The emulator run (rules.emulator.mjs) is the one that counts.
import { createRequire } from 'node:module';
import { cases, at } from './cases.mjs';
const require = createRequire(import.meta.url), T = require('targaryen'), rules = require('../database.rules.json');
let bad = 0;
for (const [name, state, who, op, path, value, want] of cases) {
  const now = Date.now(), db = T.database(rules, at(state, now), now).as(who && { uid: who });
  const r = op === 'read' ? db.read(path, { now }) : op === 'set' ? db.write(path, at(value, now), { now }) : db.update(path || '/', at(value, now), { now });
  if (r.allowed !== want) { bad++; console.log('FAIL', name, '- expected', want, 'got', r.allowed, bad < 4 ? r.info?.slice?.(0, 1500) : ''); }
}
console.log(`${cases.length - bad} of ${cases.length} passed (local checker)`); process.exit(bad ? 1 : 0);
