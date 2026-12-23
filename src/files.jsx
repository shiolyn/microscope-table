import { useState } from 'preact/hooks';
import { FileJson, FileText, Printer, Info, KeyRound } from 'lucide-preact';
import * as M from './model.js';
import { firebaseReady, explain, ls } from './store.js';
import { savedCode } from './identity.js';
import { useT, Modal, Field, Text, Seg, toast, plural } from './core.jsx';
import { gameFile, openGame, transferFile, openTransfer, applyTransfer, saveFile, slug } from './transfer.js';

const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
export function Export() {
  const { store, ui } = useT(), g = store.game, close = () => ui.set({ dlg: null }), base = slug(g.bigPicture), [busy, setBusy] = useState(false);
  const game = async () => { setBusy(true); try { store.flushLog(); saveFile(`${base}-${today()}.microscope.json`, await gameFile(store)); close(); } catch (e) { toast(explain(e)); setBusy(false); } };
  return <Modal title="Export" onClose={close}><div class="choices"><button onClick={game} disabled={busy || store.stale}><FileJson /><span><b>{busy ? 'Collecting everything' : 'Game file'}</b><small>This history with its worldbuilding, images and list of changes. Safe to share: no player keys, no invitation. Opening it makes a separate copy.</small></span></button><button onClick={() => saveFile(base + '.md', M.toMarkdown(g), 'text/markdown')}><FileText /><span><b>Readable text</b><small>The history from start to end, as Markdown.</small></span></button><button onClick={() => { close(); setTimeout(() => print(), 150); }}><Printer /><span><b>Print or save as PDF</b><small>A clean page of the whole history.</small></span></button></div>
    <p class="hint">Moving to another computer? The transfer file on the home page takes everything at once.</p></Modal>;
}
/** A game file was chosen on the home page. */
export function OpenGame({ f, onClose }) {
  const st = M.seats(f.game), ready = firebaseReady(), [shared, setShared] = useState(false), [as, setAs] = useState(st.some(p => p.id === f.me) ? f.me : st[0]?.id || ''), [name, setName] = useState(ls.get('name', '')), [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); try { if (!as && name.trim()) ls.set('name', name.trim()); location.hash = await openGame(f, { shared, as: as || null, name: as ? null : name.trim() }); } catch (e) { toast(explain(e)); setBusy(false); } };
  return <Modal title="Open a game file" onClose={onClose} small><p class="serif joinpic">{f.game.bigPicture || 'Untitled history'}</p><p class="hint">{plural(M.vals(f.game.periods).length, 'Period')}, {plural(M.vals(f.game.events).length, 'Event')}, {plural(M.vals(f.game.scenes).length, 'Scene')}, {plural(M.vals(f.game.codex).length, 'page')}. This makes a separate copy. The game it came from does not change.</p>
    {ready && <div class="field"><span class="lab">Open it</span><Seg label="Open it" value={shared ? 's' : 'a'} onChange={v => setShared(v === 's')} options={[['a', 'Alone'], ['s', 'As a new shared table']]} /></div>}
    {(st.length > 1 || shared) && <Field label="Who were you?"><select value={as} onChange={e => setAs(e.currentTarget.value)}>{st.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}<option value="">Somebody new</option></select></Field>}
    {!as && <Field label="Your name"><Text value={name} maxLength={24} onInput={setName} /></Field>}
    {shared && <p class="hint">Friends join with the new invitation and take new seats. Old cards keep the names of the people who made them.</p>}
    <div class="row end"><button class="btn" onClick={onClose}>Cancel</button><button class="btn primary" disabled={busy || (!as && !name.trim())} onClick={go}>{busy ? 'Opening' : 'Open the copy'}</button></div></Modal>;
}
export function MakeTransfer({ onClose }) {
  const [a, setA] = useState(''), [b, setB] = useState(''), [busy, setBusy] = useState(false), bad = a && b && a !== b;
  const go = async () => { setBusy(true); try { saveFile(`microscope-transfer-${today()}.PRIVATE.json`, await transferFile(a)); toast('Transfer file saved. Keep it to yourself.'); onClose(); } catch (e) { toast(explain(e)); setBusy(false); } };
  return <Modal title="Make a transfer file" onClose={onClose} small><p class="warnbox"><KeyRound /><span><b>Do not share this file with anyone.</b> Whoever opens it becomes you: your seats, your host rights and your private notes at every shared table.</span></p>
    <p class="hint">It holds {savedCode() ? 'your player key, your list of tables, ' : ''}all solo histories on this device, their images and lists of changes, and texts you did not save yet. Shared tables themselves stay online.</p>
    <Field label="Password for the file" hint="Optional, but wise if it travels by mail or a cloud drive. It cannot be recovered."><input type="password" autocomplete="new-password" value={a} onInput={e => setA(e.currentTarget.value)} /></Field>{a && <Field label="The same password again"><input type="password" autocomplete="new-password" value={b} onInput={e => setB(e.currentTarget.value)} /></Field>}{bad && <p class="hint">The two passwords differ.</p>}
    <div class="row end"><button class="btn" onClick={onClose}>Cancel</button><button class="btn primary" disabled={busy || (a && a !== b)} onClick={go}>{busy ? 'Collecting everything' : 'Save the file'}</button></div></Modal>;
}
export function OpenTransfer({ d, onClose, onDone }) {
  const [b, setBody] = useState(d.body || null), [pw, setPw] = useState(''), [busy, setBusy] = useState(false), [player, setPlayer] = useState(true), swaps = b?.code && savedCode() && savedCode() !== b.code;
  const unlock = async () => { setBusy(true); try { setBody(await openTransfer(d, pw)); } catch { toast('That password does not open this file.'); } setBusy(false); };
  const go = async () => { setBusy(true); const r = await applyTransfer(b, { player: player && !!b.code }).catch(e => ({ added: 0, error: explain(e) })); if (r.error) { toast(r.error === 'nofb' ? 'Solo histories are in. This page has no shared tables set up.' : `Solo histories are in, but not your seats: ${r.error} Open the file again once that is solved.`); onDone(); onClose(); } else location.reload(); };
  return <Modal title="Open a transfer file" onClose={onClose} small>{!b ? <><Field label="Password of the file"><input type="password" autocomplete="off" autofocus value={pw} onInput={e => setPw(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && pw && unlock()} /></Field><div class="row end"><button class="btn" onClick={onClose}>Cancel</button><button class="btn primary" disabled={!pw || busy} onClick={unlock}>{busy ? 'Opening' : 'Open'}</button></div></>
    : <><p>It brings {plural((b.solo || []).length, 'solo history', 'solo histories')}{b.code ? ` and the player${b.name ? ' ' + b.name : ''} with ${plural((b.rooms || []).length, 'shared table')}` : ''}. Nothing on this device is overwritten.</p>
      {swaps && <><p class="note"><Info />This device already is another player. Write down its recovery code first if you still need its seats.</p><label class="check"><input type="checkbox" checked={player} onChange={e => setPlayer(e.currentTarget.checked)} />Become the player in the file</label></>}
      <div class="row end"><button class="btn" onClick={onClose}>Cancel</button><button class="btn primary" disabled={busy} onClick={go}>{busy ? 'Bringing it in' : 'Bring everything in'}</button></div></>}</Modal>;
}
