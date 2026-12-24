// Long texts, automatic codex links and the codex picker.
import { h } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, Minus, Link2, Undo2, Redo2, User, Package, MapPin, Shield, ScrollText, RemoveFormatting, Plus, ChevronDown, X } from 'lucide-preact';
import * as M from './model.js';
import { ls } from './store.js';
import { useT, toast } from './core.jsx';

// ---------- pictures ----------
export const ICON = { characters: User, artifacts: Package, locations: MapPin, factions: Shield, lore: ScrollText };
export const Pic = ({ e, size = 40 }) => { const I = ICON[e.cat] || ScrollText; return e.cover ? <img class="pic" src={e.cover} alt="" style={{ width: size, height: size }} /> : <span class="pic" style={{ width: size, height: size }}><I /></span>; };
export const openEntry = (ui, id) => ui.set({ view: 'codex', entry: id, codexForm: null, trail: ui.s.view === 'codex' && ui.s.entry && ui.s.entry !== id ? [...(ui.s.trail || []), ui.s.entry].slice(-20) : ui.s.view === 'codex' ? ui.s.trail : [] });

// ---------- links on names, with a small preview ----------
let hoverFn = () => {};
export function HoverCard() {
  const { store } = useT(), [q, set] = useState(null), r = useRef(); hoverFn = set;
  const e = q && store.game.codex?.[q.id];
  useLayoutEffect(() => { const el = r.current; if (!el || !q) return; const w = el.offsetWidth, ht = el.offsetHeight; el.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.r.left)) + 'px'; el.style.top = (q.r.bottom + ht + 14 > innerHeight ? q.r.top - ht - 6 : q.r.bottom + 6) + 'px'; }, [q]);
  if (!e) return null;
  return <div class="hovercard panel" ref={r} role="tooltip"><Pic e={e} size={44} /><div><b>{e.name}</b><small>{[e.role, M.CAT_ONE[e.cat]].filter(Boolean).join(', ')}</small>{e.desc && <p>{e.desc}</p>}</div></div>;
}
export function EntryLink({ id, children }) {
  const { ui } = useT(), show = ev => hoverFn({ id, r: ev.currentTarget.getBoundingClientRect() }), hide = () => hoverFn(null);
  useEffect(() => hide, []);
  return <button type="button" class="elink" onPointerEnter={ev => ev.pointerType === 'mouse' && show(ev)} onPointerLeave={hide} onFocus={ev => ev.currentTarget.matches(':focus-visible') && show(ev)} onBlur={hide} onClick={ev => { ev.stopPropagation(); hide(); openEntry(ui, id); }}>{children}</button>;
}
export const linked = (text, codex, self) => M.linkify(text, codex, self).map((x, i) => (typeof x === 'string' ? x : <EntryLink id={x.id} key={i}>{x.t}</EntryLink>));
export function Linked({ t, self }) { const { store } = useT(); return <>{linked(t, store.game.codex, self)}</>; }

// ---------- safe rich text: a short list of tags, no attributes except checked links ----------
const TAG = { P: 'p', DIV: 'p', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', HR: 'hr', BR: 'br', A: 'a' };
const DROP = /^(SCRIPT|STYLE|HEAD|TITLE|META|LINK|IFRAME|OBJECT|TEMPLATE|SVG|MATH|NOSCRIPT)$/i;
const okHref = u => { u = String(u || '').trim(); return /^https?:\/\//i.test(u) || /^#entry\/[\w-]+$/.test(u) ? u : null; };
const parse = html => new DOMParser().parseFromString(String(html || ''), 'text/html').body;
const escT = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), escA = s => escT(s).replace(/"/g, '&quot;');
export function clean(html) {
  const walk = n => {
    if (n.nodeType === 3) return escT(n.data); if (n.nodeType !== 1 || DROP.test(n.tagName)) return '';
    const inner = [...n.childNodes].map(walk).join(''), t = TAG[n.tagName];
    if (!t) { // pasted or browser-made spans keep only their weight and slant
      const st = n.style; let o = inner; if (st && inner) { if (/^(bold|[6-9]00)$/.test(st.fontWeight)) o = `<b>${o}</b>`; if (st.fontStyle === 'italic') o = `<i>${o}</i>`; } return o;
    }
    if (t === 'br' || t === 'hr') return `<${t}>`;
    if (t === 'a') { const u = okHref(n.getAttribute('href')); return u ? `<a href="${escA(u)}">${inner}</a>` : inner; }
    if (!inner.trim() && t !== 'li') return '';
    if (t === 'p' && /<(p|h2|h3|ul|ol|blockquote|hr)\b/.test(inner)) return inner;
    return `<${t}>${inner}</${t}>`;
  };
  return [...parse(html).childNodes].map(walk).join('').trim();
}
const pcache = new Map();
export const plain = html => { let p = pcache.get(html); if (p == null) { p = String(html || '').replace(/<(br|\/p|\/li|\/h2|\/h3|\/blockquote)[^>]*>/g, ' \n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); if (pcache.size > 400) pcache.clear(); pcache.set(html, p); } return p; };
export const words = html => (plain(html).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
/** Builds elements itself instead of trusting stored markup, and links codex names on the way. */
export function RichView({ html, self }) {
  const { store } = useT(), codex = store.game.codex;
  return useMemo(() => {
    const walk = (n, inA) => { if (n.nodeType === 3) return inA ? n.data : linked(n.data, codex, self); if (n.nodeType !== 1 || DROP.test(n.tagName)) return null;
      const t = TAG[n.tagName], href = t === 'a' && okHref(n.getAttribute('href')), kids = [...n.childNodes].map(c => walk(c, inA || !!href)); if (!t || (t === 'a' && !href)) return kids; if (t === 'br' || t === 'hr') return h(t);
      if (href && href[0] === '#') { const id = href.slice(7); return codex?.[id] ? <EntryLink id={id}>{kids}</EntryLink> : kids; }
      return href ? <a href={href} target="_blank" rel="noopener noreferrer">{kids}</a> : h(t, null, kids); };
    return <div class="rich">{[...parse(html).childNodes].map(c => walk(c, false))}</div>;
  }, [html, codex, self]);
}
export function RichEditor({ id, value, onSave, onClose }) {
  const { store } = useT(), g = store.game, key = `art:${store.id}:${id}`, el = useRef(), [st, setSt] = useState({}), [link, setLink] = useState(null), [n, setN] = useState(0), sel = useRef(), timer = useRef(), dirty = useRef(false), codex = useRef(g.codex); codex.current = g.codex;
  useLayoutEffect(() => {
    const dr = ls.get(key); el.current.innerHTML = clean(dr ?? value) || '<p><br></p>'; dirty.current = dr != null;
    if (dr != null) toast('Your unsaved text is back.', ['Use the saved version', () => { ls.set(key, null); dirty.current = false; if (el.current) { el.current.innerHTML = clean(value) || '<p><br></p>'; mark(); } }]);
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch { /* older browsers */ }
    el.current.focus({ preventScroll: true }); mark();
    const leave = e => { if (dirty.current) { stash(); e.preventDefault(); } }; addEventListener('beforeunload', leave);
    return () => { removeEventListener('beforeunload', leave); clearTimeout(timer.current); if (dirty.current) stash(); globalThis.CSS?.highlights?.delete('codex'); };
  }, []);
  useEffect(() => { const f = () => { const s = getSelection(); if (!s.rangeCount || !el.current?.contains(s.anchorNode)) return; const q = c => { try { return document.queryCommandState(c); } catch { return false; } }; let b = ''; try { b = document.queryCommandValue('formatBlock').toLowerCase(); } catch { /* fine */ } setSt({ bold: q('bold'), italic: q('italic'), underline: q('underline'), strikeThrough: q('strikeThrough'), insertUnorderedList: q('insertUnorderedList'), insertOrderedList: q('insertOrderedList'), b, a: !!s.anchorNode.parentElement?.closest('a') }); }; document.addEventListener('selectionchange', f); return () => document.removeEventListener('selectionchange', f); }, []);
  const html = () => { const c = clean(el.current.innerHTML); return plain(c).trim() || /<hr>/.test(c) ? c : null; };
  const stash = () => ls.set(key, html() || '');
  const mark = () => { // underline names while writing, without touching the text itself
    if (!el.current) return; setN(words(el.current.innerHTML)); if (!globalThis.Highlight || !globalThis.CSS?.highlights) return; const rs = [], w = document.createTreeWalker(el.current, 4); let t;
    while ((t = w.nextNode())) { if (t.parentElement.closest('a') || t.data !== t.data.normalize('NFC')) continue; for (const x of M.linkify(t.data, codex.current, id)) if (x.id) { const r = new Range(); r.setStart(t, x.at); r.setEnd(t, x.at + x.t.length); rs.push(r); } } CSS.highlights.set('codex', new Highlight(...rs));
  };
  const change = () => { dirty.current = true; clearTimeout(timer.current); timer.current = setTimeout(() => { stash(); mark(); }, 350); };
  const cmd = (c, v) => { el.current.focus(); document.execCommand(c, false, v); change(); };
  const block = b => cmd('formatBlock', st.b === b ? 'p' : b);
  const save = async () => { clearTimeout(timer.current); const h2 = html(); ls.set(key, h2 || ''); dirty.current = false; if ((await onSave(h2)) !== false) ls.set(key, null); }; // the local copy goes only after the save is confirmed
  const openLink = () => { const s = getSelection(); sel.current = s.rangeCount && el.current.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; const a = s.anchorNode?.parentElement?.closest?.('a'); if (a && el.current.contains(a)) { const r = document.createRange(); r.selectNodeContents(a); sel.current = r; } setLink({ v: a ? a.getAttribute('href') : '', text: sel.current ? sel.current.toString() : '' }); };
  const putLink = () => {
    const v = link.v.trim(), e = M.vals(g.codex).find(x => M.fold(x.name) === M.fold(v)), url = e ? '#entry/' + e.id : okHref(v) || (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v) ? 'https://' + v : null);
    if (!url) return toast('Enter a web address or the name of an entry.'); el.current.focus(); const s = getSelection(); if (sel.current) { s.removeAllRanges(); s.addRange(sel.current); }
    if (sel.current && !sel.current.collapsed) document.execCommand('createLink', false, url); else document.execCommand('insertHTML', false, `<a href="${escA(url)}">${escT(e ? e.name : v)}</a>&nbsp;`); setLink(null); change();
  };
  const paste = ev => { ev.preventDefault(); const hx = ev.clipboardData.getData('text/html'), tx = ev.clipboardData.getData('text/plain'); document.execCommand('insertHTML', false, hx ? clean(hx) : tx.split(/\n{2,}/).map(p => (/\n\n/.test(tx) ? `<p>${escT(p).replace(/\n/g, '<br>')}</p>` : escT(p).replace(/\n/g, '<br>'))).join('')); change(); };
  const keys = ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); save(); } if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openLink(); } };
  const B = (on, label, I, f) => <button type="button" class={'tb' + (on ? ' on' : '')} aria-pressed={!!on} title={label} aria-label={label} onPointerDown={e => e.preventDefault()} onClick={f}><I /></button>;
  return <div class="editor">
    <div class="ebar" role="toolbar" aria-label="Formatting">{B(st.bold, 'Bold (Ctrl+B)', Bold, () => cmd('bold'))}{B(st.italic, 'Italic (Ctrl+I)', Italic, () => cmd('italic'))}{B(st.underline, 'Underline (Ctrl+U)', Underline, () => cmd('underline'))}{B(st.strikeThrough, 'Strikethrough', Strikethrough, () => cmd('strikeThrough'))}<i class="vr" />{B(st.b === 'h2', 'Heading', Heading2, () => block('h2'))}{B(st.b === 'h3', 'Subheading', Heading3, () => block('h3'))}{B(st.b === 'blockquote', 'Quote', Quote, () => block('blockquote'))}{B(st.insertUnorderedList, 'Bulleted list', List, () => cmd('insertUnorderedList'))}{B(st.insertOrderedList, 'Numbered list', ListOrdered, () => cmd('insertOrderedList'))}{B(false, 'Divider', Minus, () => cmd('insertHorizontalRule'))}<i class="vr" />{B(st.a, 'Link (Ctrl+K)', Link2, openLink)}{st.a && B(false, 'Remove link', X, () => cmd('unlink'))}{B(false, 'Clear formatting', RemoveFormatting, () => { cmd('removeFormat'); document.execCommand('formatBlock', false, 'p'); })}<i class="vr" />{B(false, 'Undo', Undo2, () => cmd('undo'))}{B(false, 'Redo', Redo2, () => cmd('redo'))}<span class="grow" /><small>{n} {n === 1 ? 'word' : 'words'}</small><button type="button" class="btn mini" onClick={() => { if (dirty.current) stash(); else ls.set(key, null); onClose(); }}>Close</button><button type="button" class="btn mini primary" onClick={save}>Save</button></div>
    {link && <div class="elinkbar"><input value={link.v} autofocus ref={e => e && !e.dataset.f && (e.dataset.f = 1, e.focus())} list="entry-names" placeholder="https://… or the name of an entry" aria-label="Link to" onInput={e => setLink({ ...link, v: e.currentTarget.value })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); putLink(); } if (e.key === 'Escape') { e.stopPropagation(); setLink(null); } }} /><datalist id="entry-names">{M.vals(g.codex).map(e => <option value={e.name} key={e.id} />)}</datalist><button type="button" class="btn mini primary" onClick={putLink}>Link{link.text ? ' the selection' : ''}</button><button type="button" class="btn mini" onClick={() => setLink(null)}>Cancel</button></div>}
    <div ref={el} class="rich edit" contentEditable="true" role="textbox" aria-multiline="true" aria-label="Article" onInput={change} onPaste={paste} onDrop={e => e.preventDefault()} onKeyDown={keys} />
  </div>;
}

// ---------- choosing codex entries without typing them ----------
/** value/onValue: free text field that also offers entries. Without them it is an "add one more" box. */
export function Picker({ cats, exclude = {}, onPick, onNew, value, onValue, placeholder, label, autofocus, max }) {
  const { store } = useT(), g = store.game, free = onValue != null, [q, setQ] = useState(''), [open, setOpen] = useState(false), [typed, setTyped] = useState(false), [hi, setHi] = useState(-1), box = useRef(), inp = useRef(), txt = free ? value || '' : q, f = M.fold(txt).trim();
  const all = M.vals(g.codex).filter(e => (!cats || cats.includes(e.cat)) && !exclude[e.id]).sort((a, b) => Object.keys(M.CATS).indexOf(a.cat) - Object.keys(M.CATS).indexOf(b.cat) || a.name.localeCompare(b.name));
  const list = typed && f ? all.filter(e => M.names(e).some(n => M.fold(n).includes(f))) : all, exact = all.find(e => M.fold(e.name) === f);
  useLayoutEffect(() => { if (autofocus) inp.current?.focus({ preventScroll: true }); }, []);
  const pick = e => { onPick(e); setQ(''); setTyped(false); setHi(-1); if (free) setOpen(false); }, addNew = () => { const v = txt.trim(); if (!v) return; if (exact) pick(exact); else if (onNew) { onNew(v); setQ(''); setTyped(false); } };
  const keys = ev => { if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); setOpen(true); setHi(h0 => Math.max(-1, Math.min(list.length - 1, h0 + (ev.key === 'ArrowDown' ? 1 : -1)))); } else if (ev.key === 'Enter') { ev.preventDefault(); if (open && hi >= 0 && list[hi]) pick(list[hi]); else if (!free) addNew(); else setOpen(false); } else if (ev.key === 'Escape' && open) { ev.stopPropagation(); setOpen(false); } };
  return <div class={'picker' + (open ? ' open' : '')} ref={box} onFocusOut={e => { if (box.current && !box.current.contains(e.relatedTarget)) { setOpen(false); setTyped(false); } }}>
    <div class="pickrow"><input ref={inp} value={txt} maxLength={max || 90} placeholder={placeholder} aria-label={label || placeholder} role="combobox" aria-expanded={open} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onInput={e => { setTyped(true); setOpen(true); setHi(-1); free ? onValue(e.currentTarget.value) : setQ(e.currentTarget.value); }} onKeyDown={keys} />{all.length > 0 && <button type="button" class="caret" tabIndex={-1} aria-label="Show entries" onPointerDown={e => { e.preventDefault(); if (open) setOpen(false); else { inp.current.focus(); setOpen(true); } }}><ChevronDown /></button>}</div>
    {open && (list.length > 0 || (onNew && f)) && <ul class="picklist" role="listbox">{list.slice(0, 80).map((e, i) => <li key={e.id}><button type="button" tabIndex={-1} role="option" aria-selected={i === hi} class={i === hi ? 'on' : ''} onPointerDown={ev => ev.preventDefault()} onClick={() => pick(e)}><Pic e={e} size={24} /><span>{e.name}</span><small>{e.role || M.CAT_ONE[e.cat]}</small></button></li>)}{onNew && f && !exact && <li><button type="button" tabIndex={-1} class="new" onPointerDown={ev => ev.preventDefault()} onClick={addNew}><Plus />Add "{txt.trim()}"</button></li>}</ul>}
  </div>;
}
