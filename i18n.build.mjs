// Connects the texts of the interface to the dictionary while building. The source stays plain English:
//   <p>Nothing here yet</p>        looks up "Nothing here yet"
//   <p>Turn {n} of {all}</p>       looks up "Turn {0} of {1}", so another language can change the order
//   `${name} is an admin now.`     looks up "{0} is an admin now."
// Only texts written in the source are touched. What players write is never looked up.
import { parse } from '@babel/parser';
import MagicString from 'magic-string';
import { readFileSync } from 'node:fs';

const ATTRS = new Set(['title', 'aria-label', 'placeholder', 'label', 'hint', 'alt', 'ask', 'button', 'yes', 'no']);
const jsxText = v => { // the same rules JSX has for line breaks
  const ls = v.split(/\r\n|\n|\r/); let last = 0; ls.forEach((l, i) => { if (/[^ \t]/.test(l)) last = i; }); let s = '';
  ls.forEach((l, i) => { let t = l.replace(/\t/g, ' '); if (i) t = t.replace(/^ +/, ''); if (i !== ls.length - 1) t = t.replace(/ +$/, ''); if (t) { if (i !== last) t += ' '; s += t; } }); return s;
};
const wordy = s => /\p{L}{2,}/u.test(s);
const js = JSON.stringify;
/** dict: Map or object of known texts. found: collects every text that could be looked up, for the check. */
export function transform(code, file, dict, found = []) {
  const ast = parse(code, { sourceType: 'module', plugins: ['jsx'] }), m = new MagicString(code); let used = false;
  const own = k => Object.prototype.hasOwnProperty.call(dict, k), has = k => own(k) || own(file + ':' + k), T = (s, k) => `__t(${js(s)}${own(file + ':' + k) ? ', ' + js(file + ':' + k) : ''})`, note = (k, n, sure) => found.push({ k, file, line: n.loc.start.line, sure });
  const src = n => m.slice(n.start, n.end);
  const kids = n => { const o = []; for (const k in n) { if (k === 'loc' || k === 'extra' || k.endsWith('Comments')) continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x?.type && o.push([x, k])); else if (v?.type) o.push([v, k]); } return o; };
  const chain = n => (n.type === 'BinaryExpression' && n.operator === '+' && !n.extra?.parenthesized ? [...chain(n.left), ...chain(n.right)] : [n]);
  const visit = (n, ctx = {}) => {
    if (n.type === 'ImportDeclaration' || n.type === 'ExportNamedDeclaration' && n.source) return;
    if (n.type === 'CallExpression' && (n.callee.name || n.callee.property?.name) === 'raw') return; // stored in the game, so it stays the same for everybody
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') {
      const cs = n.children.map(c => (c.type === 'JSXText' ? { t: jsxText(c.value), c } : { c })).filter(x => x.t !== '' && !(x.c.type === 'JSXExpressionContainer' && x.c.expression.type === 'JSXEmptyExpression'));
      if (n.openingElement) visit(n.openingElement, {});
      n.children.forEach(c => c.type !== 'JSXText' && visit(c, {}));
      const parts = cs.map(x => x.t != null ? x.t : x.c.type === 'JSXExpressionContainer' && x.c.expression.type === 'StringLiteral' ? x.c.expression.value : null), texts = parts.filter(p => p != null && wordy(p));
      if (texts.length && parts.some(p => p == null)) {
        let i = 0; const key = parts.map(p => (p == null ? `{${i++}}` : p)).join(''), lead = key.match(/^\s*/)[0], tail = key.match(/\s*$/)[0], k = key.trim(); note(k, n, 'mix');
        if (has(k)) { const args = cs.filter((_, j) => parts[j] == null).map(x => (x.c.type === 'JSXExpressionContainer' ? src(x.c.expression) : x.c.type === 'JSXSpreadChild' ? '' : src(x.c))); const a = cs[0].c.start, b = cs.at(-1).c.end; m.overwrite(a, b, `{__tt(${js(lead + k + tail)}, ${args.map(z => `(${z})`).join(', ')})}`); used = true; return; }
      }
      cs.forEach(x => { if (x.t == null || !wordy(x.t)) return; const k = x.t.trim(); note(k, x.c, 'text'); if (has(k)) { m.overwrite(x.c.start, x.c.end, `{${T(x.t, k)}}`); used = true; } });
      return;
    }
    if (n.type === 'JSXAttribute') { const v = n.value, name = n.name.name; if (v?.type === 'StringLiteral') { if (ATTRS.has(name) && wordy(v.value)) { note(v.value.trim(), v, 'attr'); if (has(v.value.trim())) { m.overwrite(v.start, v.end, `{${T(v.value, v.value.trim())}}`); used = true; } } return; } if (v) visit(v, {}); return; }
    if (n.type === 'TemplateLiteral') {
      n.expressions.forEach(e => visit(e, {})); if (ctx.tag) return;
      const k0 = n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join(''), k = k0.trim(); if (!wordy(n.quasis.map(q => q.value.cooked).join(' '))) return; note(k, n, 'tpl');
      if (has(k)) { m.overwrite(n.start, n.end, n.expressions.length ? `__tx(${js(k0)}, ${n.expressions.map(e => `(${src(e)})`).join(', ')})` : T(k0, k)); used = true; } return;
    }
    if (n.type === 'BinaryExpression' && n.operator === '+') {
      const c = chain(n); if (c.some(x => x.type === 'StringLiteral' && wordy(x.value)) && c.some(x => x.type !== 'StringLiteral')) {
        c.forEach(x => x.type !== 'StringLiteral' && visit(x, {})); let i = 0; const k0 = c.map(x => (x.type === 'StringLiteral' ? x.value : `{${i++}}`)).join(''), k = k0.trim(); note(k, n, 'sum');
        if (has(k)) { m.overwrite(n.start, n.end, `__tx(${js(k0)}, ${c.filter(x => x.type !== 'StringLiteral').map(x => `(${src(x)})`).join(', ')})`); used = true; return; }
        c.forEach(x => x.type === 'StringLiteral' && lit(x)); return;
      }
    }
    if (n.type === 'BinaryExpression' && /^[!=]==?$|^in$/.test(n.operator)) { for (const x of [n.left, n.right]) if (x.type !== 'StringLiteral') visit(x, {}); return; }
    if (n.type === 'SwitchCase') { n.consequent.forEach(x => visit(x, {})); return; }
    if (n.type === 'ObjectProperty') { if (n.computed) visit(n.key, {}); if (n.value.type === 'AssignmentPattern' || !n.shorthand) visit(n.value, {}); return; }
    if (n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression') { visit(n.object, {}); if (n.computed && n.property.type !== 'StringLiteral') visit(n.property, {}); return; }
    if (n.type === 'TaggedTemplateExpression') { visit(n.quasi, { tag: true }); return; }
    if (n.type === 'StringLiteral') { lit(n); return; }
    for (const [c] of kids(n)) visit(c, {});
  };
  const lit = x => { const k = x.value.trim(); if (!wordy(k)) return; note(k, x, 'str'); if (has(k)) { m.overwrite(x.start, x.end, T(x.value, k)); used = true; } };
  visit(ast.program); if (used) m.prepend(`import { t as __t, tt as __tt, tx as __tx } from ${js((file.includes('/') ? '' : './') + 'i18n.js')};\n`);
  return m.toString();
}
export const plugin = dict => ({ name: 'i18n', setup(b) { b.onLoad({ filter: /src\/[\w.]+\.jsx?$/ }, a => { const file = a.path.split('/').pop(); if (['i18n.js', 'tr.js', 'tree.js', 'identity.js'].includes(file)) return; return { contents: transform(readFileSync(a.path, 'utf8'), file, dict), loader: 'jsx' }; }); } });
