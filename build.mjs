// Bundles src/ into one self-contained page: public/index.html
import { build } from 'esbuild';
import { readFileSync as r, writeFileSync as w, mkdirSync, readdirSync } from 'node:fs';
import { writeConfig } from './config.mjs';
import { plugin } from './i18n.build.mjs';
import tr from './src/tr.js';
const F = 'node_modules/@fontsource/';
const face = (dir, file, fam, wt) => ['latin', 'latin-ext'].map(s => `@font-face{font-family:"${fam}";font-weight:${wt};font-display:swap;src:url(data:font/woff2;base64,${r(`${F}${dir}/files/${dir}-${s}-${wt}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${s === 'latin' ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' : 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+2C60-2C7F'}}`).join('\n');
const fonts = [face('barlow', 0, 'Barlow', 400), face('barlow', 0, 'Barlow', 500), face('barlow', 0, 'Barlow', 600), face('playfair-display', 0, 'Playfair Display', 500), face('kalam', 0, 'Kalam', 400)].join('\n');
const out = await build({ entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', jsx: 'automatic', jsxImportSource: 'preact', charset: 'utf8', legalComments: 'none', alias: { react: 'preact/compat' }, logLevel: 'info', plugins: [plugin(tr)] });
const css = await build({ entryPoints: ['src/styles.css'], minify: true, write: false, target: 'es2022' });
const html = r('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css.outputFiles[0].text).replace('/*JS*/', () => out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
mkdirSync('public', { recursive: true }); w('public/index.html', html); w('public/sw.js', r('src/sw.js')); for (const f of readdirSync('src/app')) w('public/' + f, r('src/app/' + f)); // what the browser needs to install the site as an app
console.log('public/index.html', Math.round(html.length / 1024) + ' KB');
try { writeConfig(); } catch (e) { console.error(e.message); process.exit(1); }
