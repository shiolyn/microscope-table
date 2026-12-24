import { useEffect, useState } from 'preact/hooks';
import { ArchiveRestore, Download, FolderOpen, Trash2, Archive } from 'lucide-preact';
import { locale } from './i18n.js';
import { list, remove, snapshot, toFile } from './backup.js';
import { OpenGame } from './files.jsx';
import { APP, saveFile, slug } from './transfer.js';
import { Modal, Sure, plural, toast } from './core.jsx';

const WHY = { hand: 'made by you', end: 'when the session ended' };
export const stamp = t => new Date(t).toLocaleString(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const fileStamp = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };

/** All copies of one history, or of every history on this device. */
export function Backups({ store, onClose }) {
  const [l, set] = useState(null), [open, setOpen] = useState(null), [busy, setBusy] = useState(false), load = () => list(store?.id).then(set, () => set([])); useEffect(() => { load(); }, []);
  const now = async () => { setBusy(true); const b = await snapshot(store, 'hand').catch(() => null); toast(b ? 'Backup made.' : 'There is nothing to back up yet.'); await load(); setBusy(false); };
  const save = async b => { try { const f = await toFile(b); saveFile(`${slug(b.title)}-${fileStamp(b.at)}.microscope.json`, JSON.stringify({ app: APP, kind: 'game', v: 3, ...f })); } catch { toast('This backup could not be read.'); } };
  if (open) return <OpenGame f={open} onClose={() => setOpen(null)} />;
  const by = {}; (l || []).forEach(b => (by[b.gid] ||= []).push(b));
  return <Modal title="Backups" onClose={onClose}><p class="hint">Made by themselves while you play: every ten minutes when something changed, and when a session ends. They stay on this device. Opening one makes a separate copy, so the history you have now is never replaced.</p>
    {store && <div class="row"><button class="btn" disabled={busy || !!store.stale} onClick={now}><Archive />{busy ? 'Making a backup' : 'Back up now'}</button></div>}
    {l === null ? <p class="hint">Loading</p> : !l.length ? <p class="empty">No backups yet. The first one is made a few minutes after you start playing.</p> : Object.values(by).map(bs => <section class="bks" key={bs[0].gid}>{!store && <h3 class="serif">{bs[0].title || 'Untitled history'}<small>{bs[0].kind === 'cloud' ? 'Shared table' : 'Solo'}</small></h3>}<ul>{bs.map(b => <li key={b.id}><span><b>{stamp(b.at)}</b><small>{plural(b.n.periods, 'Period')}, {plural(b.n.events, 'Event')}, {plural(b.n.scenes, 'Scene')}, {plural(b.n.pages, 'page')}{WHY[b.why] && ` (${WHY[b.why]})`}</small></span><span class="grow" /><button class="btn mini" onClick={() => toFile(b).then(setOpen, () => toast('This backup could not be read.'))}><ArchiveRestore />Open a copy</button><button class="icon ghost" title="Save as a file" aria-label="Save as a file" onClick={() => save(b)}><Download /></button><Sure cls="danger" label="Delete this backup" ask="Delete it?" onYes={() => remove(b).then(load)}><Trash2 /></Sure></li>)}</ul></section>)}
    <p class="hint">Clearing the data of this browser also clears the backups. Save one as a file now and then if the history matters to you.</p></Modal>;
}
