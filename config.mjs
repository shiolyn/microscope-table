// Reads firebase-config.js in whatever shape it was pasted and writes public/firebase-config.js for the page.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function readConfig(text) {
  const code = text.replace(/^\s*\/\/.*$/gm, ''), c = {};
  for (const k of ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId', 'siteUrl']) { const m = code.match(new RegExp(`["']?${k}["']?\\s*:\\s*["'\`“”‘’]([^"'\`“”‘’]+)["'\`“”‘’]`)); if (m && !/PASTE/.test(m[1])) c[k] = m[1].trim(); }
  const need = ['apiKey', 'databaseURL', 'projectId'], missing = need.filter(k => !c[k]);
  if (missing.length === need.length) return null; // not set up yet: solo only
  if (missing.length) throw new Error(`firebase-config.js is missing ${missing.join(' and ')}.${missing.includes('databaseURL') ? ' Copy it from the top of the Realtime Database page in the Firebase console, for example: databaseURL: "https://my-table-default-rtdb.europe-west1.firebasedatabase.app",' : ''}`);
  if (!/^https:\/\/[\w.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(c.databaseURL)) throw new Error('databaseURL in firebase-config.js does not look like a Realtime Database address: ' + c.databaseURL);
  c.databaseURL = c.databaseURL.replace(/\/$/, ''); c.authDomain ||= c.projectId + '.firebaseapp.com';
  return c;
}
export function writeConfig() {
  const c = readConfig(readFileSync('firebase-config.js', 'utf8')); if (c && process.env.SITE_URL) c.siteUrl ||= process.env.SITE_URL.replace(/\/?$/, '/');
  mkdirSync('public', { recursive: true }); writeFileSync('public/firebase-config.js', `window.FIREBASE_CONFIG = ${JSON.stringify(c || {}, null, 2)};\n`);
  console.log(c ? `Firebase project: ${c.projectId}` : 'No Firebase project yet. Only solo play will work.'); return c;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { try { if (!writeConfig() && process.argv.includes('--need')) process.exit(2); } catch (e) { console.error(e.message); process.exit(1); } }
