// The language of the interface. Every player chooses their own; what is written in a history is never translated.
import tr from './tr.js';
const read = () => { try { return JSON.parse(localStorage.getItem('mscope:lang')); } catch { return null; } };
export const LANGS = { en: 'English', tr: 'Türkçe' };
export const lang = (() => { const l = typeof localStorage === 'undefined' ? null : read(); return LANGS[l] ? l : typeof navigator !== 'undefined' && /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en'; })();
/** Times and dates are written the way the language does it. */
export const locale = lang === 'tr' ? 'tr-TR' : 'en-GB';
const D = lang === 'tr' ? tr : null, wrap = (s, v) => (v == null ? s : s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0]);
if (typeof document !== 'undefined') document.documentElement.lang = lang;
// t, tx and tt are put in by the build (i18n.build.mjs). `k` is only there when a text means something else in one file.
export const t = (s, k) => (D ? wrap(s, D[k || s.trim()]) : s);
export const tx = (s, ...a) => t(s).replace(/\{(\d+)\}/g, (_, i) => a[i] ?? '');
export const tt = (s, ...a) => t(s).split(/(\{\d+\})/).filter(Boolean).map(p => (/^\{\d+\}$/.test(p) ? a[+p.slice(1, -1)] : p));
/** For words that are stored in the game in English, such as the ready-made traits, or that look like code. */
export const loc = s => (D ? D['loc:' + s] ?? D[s] ?? s : s);
export const cap = s => s.replace(/^./u, c => c.toLocaleUpperCase(lang));
/** The new language starts with a fresh page. The place in the app stays the same, because it is in the address. */
export function setLang(l) { try { localStorage.setItem('mscope:lang', JSON.stringify(l)); } catch { return; } location.reload(); }
