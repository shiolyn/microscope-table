// Every text of the interface has to be in the dictionary, and the dictionary may hold nothing that is not used any more.
import { readFileSync, readdirSync } from 'node:fs';
import { transform } from '../i18n.build.mjs';
import tr from '../src/tr.js';
const SAME = new Set(`Period|Event|Scene|Lens|Focus|Legacy|Palette|Push|Light|Dark|Laser|Oracle|Eras|Chronicle|Stage|Canvas|Timeline|Worldbuilding|Worldbuilding codex|MICROSCOPE|Microscope|Period:|Event:|Scene:|Period {0}|Period {0}: {1}|Event: {0}|Scene: {0}|{0}Scene{1}|Stage{0}|Solo|Video|{0}|XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX|ABCD-EFGH-JKLM|https://|lamemage.com|0123456789ABCDEFGHJKMNPQRSTVWXYZ|ABCDEFGHJKMNPQRSTUVWXYZ23456789|SHA-256|NFC|NFD|PBKDF2|AES-GCM|(prefers-color-scheme: dark)|ArrowDown|ArrowUp|Do not share this file with anyone. Whoever opens it becomes you.`.split('|')); // the last one is written into the file itself
const found = [], used = new Set(); for (const f of readdirSync(new URL('../src/', import.meta.url))) if (/\.jsx?$/.test(f) && !['i18n.js', 'tr.js', 'tree.js', 'identity.js', 'sw.js', 'seeds.js'].includes(f)) transform(readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), f, tr, found);
const has = (k, f) => { for (const x of [f + ':' + k, k]) if (x in tr) { used.add(x); return true; } return false; }, missing = [];
const whole = new Set(found.filter(x => x.sure === 'mix' && has(x.k, x.file)).map(x => x.file + x.line));
for (const x of found) {
  if (has(x.k, x.file) || SAME.has(x.k)) continue; if (x.sure === 'mix') continue; // its parts are listed too
  if (x.sure === 'text' && whole.has(x.file + x.line)) continue;
  const t = x.k.replace(/\{\d\}/g, '').trim(); if (!/\p{L}{2,}/u.test(t)) continue;
  if (x.sure === 'text' || x.sure === 'attr' || /^["(]?[A-Z][a-z']+( |$|[.?!:])/.test(t) || /[a-z] [a-z]+.*[.?!]$/.test(t)) missing.push(`${x.file}:${x.line}  ${x.sure}  ${x.k}`);
}
const locs = readFileSync(new URL('../src/model.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/changes.jsx', import.meta.url), 'utf8');
const idle = Object.keys(tr).filter(k => !used.has(k) && !(k.startsWith('loc:') && locs.includes(`'${k.slice(4)}'`)));
const args = Object.entries(tr).filter(([k, v]) => JSON.stringify((k.match(/\{\d\}/g) || []).sort()) !== JSON.stringify((v.match(/\{\d\}/g) || []).sort())).map(([k]) => k);
if (missing.length) console.log('Not translated:\n  ' + [...new Set(missing)].join('\n  ')); if (idle.length) console.log('Not used any more:\n  ' + idle.join('\n  ')); if (args.length) console.log('Different {numbers}:\n  ' + args.join('\n  '));
if (missing.length || idle.length || args.length) process.exit(1);
console.log(`Dictionary: ${Object.keys(tr).length} texts, all of them used, none missing`);
