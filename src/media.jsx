import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Images, Play, X, ChevronLeft, ChevronRight, Film, Upload } from 'lucide-preact';
import { Box } from './motion.jsx';
import * as M from './model.js';
import { shrink } from './store.js';
import { useT, AddLine, Sure, toast } from './core.jsx';

const yt = u => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1], isFile = u => /\.(mp4|webm|ogg|ogv|mov)(\?|#|$)/i.test(u || '');
/** Always the same moment for the same video, but a different one for each. */
const moment = id => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 997; return 0.12 + (h / 997) * 0.6; };
/** A small picture of an image or a video. Sites that give no picture get a plain play sign. */
export function Thumb({ m, badge = true }) {
  const [bad, setBad] = useState(false), y = m.type === 'video' && yt(m.url);
  const pic = m.type === 'image' ? <img src={m.th} alt={m.name || 'Image'} draggable={false} /> : bad ? null : y ? <img src={`https://i.ytimg.com/vi/${y}/mqdefault.jpg`} alt="Video" loading="lazy" referrerpolicy="no-referrer" onError={() => setBad(true)} /> : isFile(m.url) ? <video src={m.url} muted playsInline preload="metadata" tabIndex={-1} onLoadedMetadata={e => { const d = e.currentTarget.duration; if (isFinite(d)) e.currentTarget.currentTime = d * moment(m.id); }} onError={() => setBad(true)} /> : null;
  return <span class={'thumb' + (pic ? '' : ' blank')}>{pic || <Play />}{m.type === 'video' && badge && <i class="vbadge">Video</i>}</span>;
}
/** The button that stays in sight: a little stack of pictures and how many there are. */
export function MediaButton({ e, can, on, onClick }) {
  const l = M.sorted(e.media, 'at').reverse(); if (!l.length && !can) return null;
  return <button class={'mediabtn' + (on ? ' on' : '')} aria-expanded={on} aria-label={l.length ? `Media, ${l.length}` : 'Add media'} onClick={onClick}>{l.length ? <span class="mstack">{l.slice(0, 3).map(m => <Thumb key={m.id} m={m} badge={false} />)}</span> : <Images />}<b>{l.length ? 'Media' : 'Add media'}</b>{l.length > 0 && <small>{l.length}</small>}</button>;
}
export function MediaPanel({ e, can, close }) {
  const { store, ui } = useT(), list = M.sorted(e.media, 'at'), [over, setOver] = useState(false), [busy, setBusy] = useState(false), [url, setUrl] = useState(false), inp = useRef();
  const add = async files => { setBusy(true); for (const f of files) { if (!f.type.startsWith('image/')) { toast('Videos are added as links. Images can be dropped here.'); continue; } try { const id = M.rid(), data = await shrink(f), th = await shrink(f, 360, 0.7); await store.putMedia(id, data); await store.commit({ [`codex/${e.id}/media/${id}`]: { type: 'image', name: f.name.replace(/\.\w+$/, ''), th, at: Date.now() } }, { undo: false }); } catch (x) { toast(x.message || 'That image could not be added.'); } } setBusy(false); };
  const link = u => { let h; try { h = new URL(u); if (h.protocol !== 'https:') throw 0; } catch { return toast('The link has to start with https://'); } store.commit({ [`codex/${e.id}/media/${M.rid()}`]: { type: 'video', url: u, name: isFile(u) ? decodeURIComponent(h.pathname.split('/').pop()).slice(0, 80) : yt(u) ? 'YouTube video' : h.hostname, at: Date.now() } }, { undo: false }); setUrl(false); };
  return <Box tag="section" kind="dock" class={'panel dock mediap' + (over ? ' over' : '')} aria-label={`Media of ${e.name}`} onDragOver={x => { if (can) { x.preventDefault(); setOver(true); } }} onDragLeave={x => !x.currentTarget.contains(x.relatedTarget) && setOver(false)} onDrop={x => { x.preventDefault(); setOver(false); can && add([...x.dataTransfer.files]); }}>
    <header class="phead"><span class="kind"><Images />Media{list.length > 0 && ` (${list.length})`}</span><button class="icon ghost" aria-label="Close media" onClick={close}><X /></button></header>
    <div class="pbody">{can && <div class="madd"><button class="btn" disabled={busy} onClick={() => inp.current.click()}><Upload />{busy ? 'Adding' : 'Image'}</button><button class="btn" aria-expanded={url} onClick={() => setUrl(!url)}><Film />Video link</button><input ref={inp} type="file" accept="image/*" multiple hidden onChange={x => { add([...x.currentTarget.files]); x.currentTarget.value = ''; }} /></div>}
      {url && <AddLine placeholder="https://" autofocus onAdd={link} />}
      {list.length ? <div class="mgrid">{list.map((m, i) => <figure key={m.id}><button onClick={() => ui.set({ viewer: i })} aria-label={m.type === 'video' ? `Open video ${i + 1}` : `Open image ${i + 1}`}><Thumb m={m} /></button>{can && <Sure cls="x" label={m.type === 'video' ? 'Remove this video' : 'Remove this image'} ask="Remove?" onYes={() => store.commit({ [`codex/${e.id}/media/${m.id}`]: null }, { undo: false })}><X /></Sure>}</figure>)}</div> : <p class="hint mnone">{can ? 'Drop images anywhere on this panel, or use the buttons.' : 'Nothing here yet.'}</p>}</div></Box>;
}
/** One picture or video over everything, with arrows to the next one. */
export function Viewer({ e }) {
  const { ui } = useT(), list = M.sorted(e.media, 'at'); if (!list.length) return null;
  return <Large list={list} at={Math.min(ui.s.viewer, list.length - 1)} go={viewer => ui.set({ viewer })} close={() => ui.set({ viewer: null })} />;
}
function Large({ list, at, go, close }) {
  const { store } = useT(), m = list[at], [src, set] = useState(null), n = list.length, y = yt(m.url), step = d => go((at + d + n) % n), x0 = useRef(null), box = useRef();
  useEffect(() => { set(null); let on = true; m.type === 'image' && store.getMedia(m.id).then(d => on && set(d || m.th)).catch(() => on && set(m.th)); return () => { on = false; }; }, [m.id]);
  useEffect(() => { box.current.focus(); }, []);
  useLayoutEffect(() => { const k = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } if (n > 1 && e.key === 'ArrowRight') step(1); if (n > 1 && e.key === 'ArrowLeft') step(-1); }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true); });
  return <Box kind="scrim" class="scrim viewer" role="dialog" aria-modal="true" aria-label={`${at + 1} of ${n}`} tabIndex={-1} r={box} onPointerDown={e => (x0.current = [e.clientX, e.target === e.currentTarget])} onPointerUp={e => { const s = x0.current; x0.current = null; if (!s) return; const d = e.clientX - s[0]; if (n > 1 && e.pointerType !== 'mouse' && Math.abs(d) > 50) return step(d < 0 ? 1 : -1); if (s[1] && e.target === e.currentTarget) close(); }}>
    {m.type === 'image' ? <img class="vfull" key={m.id} src={src || m.th} alt={m.name || 'Image'} draggable={false} /> : y ? <iframe class="vfull vframe" key={m.id} src={`https://www.youtube-nocookie.com/embed/${y}`} title="Video" allow="fullscreen; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" /> : isFile(m.url) ? <video class="vfull" key={m.id} src={m.url} controls /> : <div class="panel vlink"><Play /><p>This site only plays its videos on its own page.</p><a class="btn primary" href={m.url} target="_blank" rel="noopener noreferrer">Open the video</a></div>}
    {n > 1 && <><button class="vnav l" aria-label="Previous" onClick={() => step(-1)}><ChevronLeft /></button><button class="vnav r" aria-label="Next" onClick={() => step(1)}><ChevronRight /></button><span class="vcount">{at + 1} of {n}</span></>}
    <button class="vnav c" aria-label="Close" onClick={close}><X /></button></Box>;
}
