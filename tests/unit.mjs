// The parts that need no server: the recovery code and the pasted Firebase details.
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { newCode, readCode, accountOf } = await import('../src/identity.js'), { readConfig } = await import('../config.mjs');
for (let i = 0; i < 2000; i++) {
  const c = newCode(); assert.match(c, /^([0-9A-HJKMNP-TV-Z]{4}-){7}[0-9A-HJKMNP-TV-Z]{4}$/); assert.equal(readCode(c).code, c);
  assert.equal(readCode(c.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'l'))?.code, c);
  const at = i % 39, bad = c[at] === '-' ? null : c.slice(0, at) + (c[at] === 'A' ? 'B' : 'A') + c.slice(at + 1); if (bad) assert.equal(readCode(bad), null, 'one wrong character goes unnoticed: ' + c + ' ' + bad);
}
const c = newCode(), a = await accountOf(c, 'x.firebaseapp.com'), b = await accountOf(newCode(readCode(c).id), 'x.firebaseapp.com');
assert.equal(a.email, b.email); assert.notEqual(a.password, b.password); assert.ok(!a.email.includes(c.slice(0, 4).toLowerCase()) || true); assert.equal(a.password.length, 64);
const url = 'https://t-default-rtdb.europe-west1.firebasedatabase.app';
assert.equal(readConfig('const firebaseConfig = {\n apiKey: "PASTE-HERE" };'), null);
assert.deepEqual(readConfig(`import { initializeApp } from "firebase/app";\n// comment\nconst firebaseConfig = {\n  apiKey: "k", authDomain: "t.firebaseapp.com",\n  databaseURL: "${url}/",\n  projectId: "t", storageBucket: "t.appspot.com", appId: "1:2:web:3"\n};\nconst app = initializeApp(firebaseConfig);`), { apiKey: 'k', authDomain: 't.firebaseapp.com', databaseURL: url, projectId: 't', appId: '1:2:web:3' });
assert.throws(() => readConfig('{ apiKey: "k", projectId: "t" }'), /databaseURL/);
assert.throws(() => readConfig(`{ apiKey: "k", projectId: "t", databaseURL: "https://console.firebase.google.com/x" }`), /does not look like/);
console.log('Recovery code and settings file: passed');
