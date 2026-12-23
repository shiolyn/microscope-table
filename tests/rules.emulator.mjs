// Runs every case against the Firebase emulator: npm run test:rules
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { ref, get, set, update } from 'firebase/database';
import { cases, at } from './cases.mjs';
const env = await initializeTestEnvironment({ projectId: 'demo-microscope', database: { rules: readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8') } });
let bad = 0;
for (const [name, state, who, op, path, value, want] of cases) {
  await env.withSecurityRulesDisabled(c => set(ref(c.database()), at(state, Date.now())));
  const db = (who ? env.authenticatedContext(who) : env.unauthenticatedContext()).database(), r = path ? ref(db, path) : ref(db); let got = true;
  try { await (op === 'read' ? get(r) : op === 'set' ? set(r, at(value, Date.now())) : update(r, at(value, Date.now()))); } catch (e) { got = false; if (!/permission/i.test(e.message)) console.log('  odd error in', name, e.message); }
  if (got !== want) { bad++; console.log('FAIL', name, '- expected', want, 'got', got); }
}
await env.cleanup();
console.log(`${cases.length - bad} of ${cases.length} passed (Firebase emulator)`); process.exit(bad ? 1 : 0);
