import { render, options } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Microscope, Plus, Users, User, FolderOpen, Trash2, LogIn, KeyRound, Copy, Eye, PackageOpen, Archive, MonitorDown } from 'lucide-preact';
import * as M from './model.js';
import { ls, disk, localGames, dropUnder, LocalStore, CloudStore, firebaseReady, firebase, createRoom, acceptInvite, watchRooms, forgetRoom, explain } from './store.js';
import { lang, LANGS, setLang } from './i18n.js';
import { readCode, savedCode } from './identity.js';
import { isTransfer, readGame } from './transfer.js';
import { OpenGame, OpenTransfer, MakeTransfer } from './files.jsx';
import { Ctx, makeUi, Toasts, Asker, useForce, useTheme, ThemeIcon, Modal, Field, Text, ask, toast } from './core.jsx';
import { autoBackup } from './backup.js';
import { Backups } from './backups.jsx';
import { Options } from './setup.jsx';
import { Table } from './table.jsx';
import { clearDrafts } from './forms.jsx';
import { setTable } from './lesson.js';
import { Learn, LessonHome, knowsGame, useLesson } from './learn.jsx';
import { Tour } from './tour.jsx';

// Preact 11 no longer adds px to numeric styles on its own.
const PX = new Set(['left', 'top', 'right', 'bottom', 'width', 'height', 'fontSize']), prevVnode = options.vnode;
options.vnode = v => { const st = typeof v.type === 'string' && v.props?.style; if (st && typeof st === 'object') { let o = null; for (const k in st) if (PX.has(k) && typeof st[k] === 'number') (o ||= { ...st })[k] = st[k] + 'px'; if (o) v.props.style = o; } prevVnode?.(v); };

const route = () => { const m = location.hash.match(/^#\/(g|t|r)\/([\w-]+)/); return m ? { k: m[1], id: m[2] } : { k: 'home' }; };
// The browser offers to install the site as an app. It asks once, early, so the offer is kept until somebody wants it.
let offer = null; const offerSubs = new Set(), setOffer = e => { offer = e; offerSubs.forEach(f => f()); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); setOffer(e); }); addEventListener('appinstalled', () => setOffer(null));
if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.().catch(() => {}); // an installed app keeps its games when the disk gets full
function Install() {
  const f = useForce(); useEffect(() => { offerSubs.add(f); return () => offerSubs.delete(f); }, []); if (!offer) return null;
  return <section class="ident install"><h2>Install as an app</h2><p class="hint">It gets its own icon and its own window. The games stay the same ones, and it is always up to date.</p><button class="btn" onClick={async () => { const e = offer; setOffer(null); e.prompt(); await e.userChoice.catch(() => {}); }}><MonitorDown />Install</button></section>;
}
let pending = null; // a freshly made game waiting for its table to open

function Home({ theme, flip }) {
  const [games, setGames] = useState(null), [rooms, setRooms] = useState(ls.get('rooms', [])), [dlg, setDlg] = useState(null), [name, setName] = useState(ls.get('name', '')), [code, setCode] = useState(''), inp = useRef(), ready = firebaseReady(), [title, setTitle] = useState(''), [opts, setOpts] = useState({});
  const load = () => localGames().then(l => { knowsGame(l.length); setGames(l); }); useEffect(() => { load(); }, []);
  const [busy, setBusy] = useState(false), make = async mode => { const n = name.trim() || (mode === 'solo' ? 'You' : ''), mk = uid => M.newGame({ mode, player: { name: n }, uid, name: title.trim(), settings: opts }).game; if (name.trim()) ls.set('name', name.trim()); if (mode === 'solo') { const id = M.rid(10); pending = { id, make: mk }; location.hash = `/g/${id}`; return; } setBusy(true); try { location.hash = '/r/' + (await createRoom(mk)); } catch (e) { toast(explain(e)); setBusy(false); } };
  useEffect(() => { if (!ready || !savedCode()) return; let off, gone; watchRooms(setRooms).then(f => { gone ? f() : (off = f); }).catch(() => {}); return () => { gone = true; off?.(); }; }, []);
  const open = async f => { try { const d = JSON.parse(await f.text()); if (isTransfer(d)) return setDlg({ transfer: d }); const g = readGame(d); if (!g) throw 0; setDlg({ game: g }); } catch { toast('This file was not made by this app.'); } };
  const del = async g => { if (await ask({ title: 'Delete this history?', lines: [M.nameOf(g.game) || 'Untitled history', 'It is erased from this browser. Its backups stay until you delete them too.'], yes: 'Delete', danger: true })) { for (const e of M.vals(g.game.codex)) for (const m of M.vals(e.media)) await disk.del('media', g.id + '/' + m.id); await disk.del('games', g.id); await dropUnder('log', g.id + '/'); load(); } };
  const when = t => new Date(t).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
  const strip = g => <span class="strip" aria-hidden="true">{M.periodsOf(g).slice(0, 14).map(p => <i key={p.id} class={p.tone} style={{ flex: 1 + M.eventsOf(g, p.id).length }} />)}</span>;
  return <main class="home"><div class="panel homelang" role="group" aria-label="Language">{Object.entries(LANGS).map(([k, l]) => <button key={k} lang={k} class={lang === k ? 'on' : ''} aria-pressed={lang === k} title={l} onClick={() => lang !== k && setLang(k)}>{k.toUpperCase()}</button>)}</div><button class="icon panel hometheme" aria-label="Switch theme" onClick={flip}><ThemeIcon t={theme} /></button>
    <header><Microscope /><div><h1>MICROSCOPE</h1><p>A Fractal Role-Playing Game of Epic Histories</p></div></header>
    <div class="starts"><button class="panel start" onClick={() => { setTitle(''); setOpts({}); setDlg('solo'); }}><User /><b class="serif">Play solo</b><span>Dice, an oracle and a journal instead of a table. Saved in this browser.</span></button><button class="panel start" onClick={() => { setTitle(''); setOpts({}); setDlg(ready ? 'table' : 'nofb'); }}><Users /><b class="serif">Open a shared table</b><span>Invite friends with a link. Everyone sees the same canvas live.</span></button><button class="panel start" onClick={() => setDlg(ready ? 'join' : 'nofb')}><LogIn /><b class="serif">Join a table</b><span>Got a code? Enter it here. With a link you are already on your way.</span></button></div>
    {rooms.length > 0 && <section><h2>Shared tables</h2><ul class="games">{rooms.map(r => <li class="panel" key={r.id}><a href={'#/r/' + r.id}><b class="serif">{r.title || 'A new history'}</b>{r.pic && <small class="pict">{r.pic}</small>}<small>{r.host ? 'You are the host' : r.role === 'watcher' ? 'Watching' : 'Playing'}, last opened {when(r.at)}</small></a><button class="icon ghost" aria-label="Take off this list" title="Take off this list" onClick={async () => { if (await ask({ title: 'Take this table off your list?', lines: ['You keep your seat. To open the table again you need its current invite link.'], yes: 'Take it off' })) { forgetRoom(r.id).catch(e => toast(explain(e))); } }}><Trash2 /></button></li>)}</ul></section>}
    <section><h2>Solo histories</h2>{games?.length ? <ul class="games">{games.map(x => <li class="panel" key={x.id}><a href={'#/g/' + x.id}><b class="serif">{M.nameOf(x.game) || 'Untitled history'}</b>{x.game.name && x.game.bigPicture && <small class="pict">{x.game.bigPicture}</small>}{strip(x.game)}<small>{M.vals(x.game.periods).length} Periods, {M.vals(x.game.events).length} Events, {M.vals(x.game.scenes).length} Scenes. Last played {when(x.updatedAt)}</small></a><button class="icon ghost danger" aria-label="Delete this history" onClick={() => del(x)}><Trash2 /></button></li>)}</ul> : games && <p class="hint">None yet. Start one above, or open a file you exported earlier.</p>}<div class="row"><button class="btn" onClick={() => inp.current.click()}><FolderOpen />Open a file</button><button class="btn" onClick={() => setDlg('backups')}><Archive />Backups</button></div><input ref={inp} hidden type="file" accept=".json,application/json" onChange={e => { const f = e.currentTarget.files[0]; f && open(f); e.currentTarget.value = ''; }} /></section>
    <LessonHome />
    <Install />
    {ready && <Identity />}
    <section class="ident"><h2>Move to another computer</h2><p class="hint">The transfer file takes everything on this device with you, your seats and host rights included. On the other computer choose Open a file.</p><button class="btn" onClick={() => setDlg('move')}><PackageOpen />Make a transfer file</button></section>
    <footer class="meta">Microscope is by Ben Robbins, Lame Mage Productions. This is a home-made table, not an official product.</footer>
    {(dlg === 'solo' || dlg === 'table') && (() => { const solo = dlg === 'solo', ok = solo || (name.trim() && title.trim()), enter = e => e.key === 'Enter' && ok && !busy && make(dlg); return <Modal title={solo ? 'New solo history' : 'New shared table'} onClose={() => setDlg(null)} small>
      <Field label={solo ? 'Name of the history' : 'Room name'} hint={solo ? 'Optional.' : 'You can change it later.'}><Text value={title} autofocus maxLength={60} onInput={setTitle} onKeyDown={enter} placeholder={solo ? '' : 'Friday at the old inn'} /></Field>
      <Field label="Your name" hint={solo ? 'Optional.' : 'This is what the others see.'}><Text value={name} maxLength={24} onInput={setName} onKeyDown={enter} /></Field>
      <details class="adv"><summary>Advanced settings</summary><p class="hint">Everything is ready to play as it is. You find the same list in Settings later.</p><Options s={{ ...M.defaults(solo), ...opts }} set={(k, v) => setOpts(o => ({ ...o, [k]: v }))} solo={solo} idle={!solo} /></details>
      <div class="row end"><button class="btn" onClick={() => setDlg(null)}>Cancel</button><button class="btn primary" disabled={busy || !ok} onClick={() => make(dlg)}><Plus />{solo ? 'Start' : 'Open the table'}</button></div></Modal>; })()}
    {dlg === 'join' && <Modal title="Join a table" onClose={() => setDlg(null)} small><Field label="Table code or invite link"><Text value={code} autofocus onInput={setCode} placeholder="ABCD-EFGH-JKLM" /></Field><div class="row end"><button class="btn primary" disabled={!M.cleanCode(code)} onClick={() => (location.hash = '/t/' + M.cleanCode(code))}>Join</button></div></Modal>}
    {dlg?.game && <OpenGame f={dlg.game} onClose={() => setDlg(null)} />}{dlg?.transfer && <OpenTransfer d={dlg.transfer} onClose={() => setDlg(null)} onDone={load} />}{dlg === 'move' && <MakeTransfer onClose={() => setDlg(null)} />}{dlg === 'backups' && <Backups onClose={() => setDlg(null)} />}
    {dlg === 'nofb' && <Modal title="Shared tables need a one-time setup" onClose={() => setDlg(null)} small><p>To play together this page needs its own free Firebase project. SETUP.md walks you through it.</p><p>Solo play works right now without it.</p></Modal>}
  </main>;
}
/** The player's key. Whoever has it is this player, so it is shown only on request. */
function Identity() {
  const [code, setCode] = useState(savedCode()), [show, setShow] = useState(false), [enter, setEnter] = useState(false), [v, setV] = useState(''), [busy, setBusy] = useState(false);
  const use = async () => { if (!readCode(v)) return toast(explain('bad-code')); if (savedCode() && savedCode() !== readCode(v).code && !(await ask({ title: 'Become this player here?', lines: ['This device stops being the player it is now. If you play at other tables from here, write down the current recovery code first.'], yes: 'Switch player' }))) return; setBusy(true); try { await (await firebase()).useCode(v); location.reload(); } catch (e) { toast(explain(e)); setBusy(false); } };
  const renew = async () => { if (!(await ask({ title: 'Make a new recovery code?', lines: ['The old code stops working on every device. Do this if somebody else saw it.'], yes: 'Make a new code' }))) return; try { setCode(await (await firebase()).renewCode()); setShow(true); toast('New code ready. Write it down.'); } catch (e) { toast(explain(e)); } };
  return <section class="ident"><h2>Your player key</h2>
    {code ? <><p class="hint">Your seats at shared tables belong to this device. With the recovery code you can sit in the same seats on another device, or after your browser data is gone. Keep it to yourself: whoever has it is you.</p>{show ? <div class="row"><code class="keycode">{code}</code><button class="btn mini" onClick={() => navigator.clipboard.writeText(code).then(() => toast('Copied.'), () => toast('Select the code and copy it by hand.'))}><Copy />Copy</button><button class="btn mini" onClick={() => setShow(false)}>Hide</button><button class="link" onClick={renew}>Someone saw it?</button></div> : <button class="btn" onClick={() => setShow(true)}><Eye />Show recovery code</button>}</> : <p class="hint">You get one when you open or join your first shared table.</p>}
    {enter ? <div class="row keyrow"><input value={v} autofocus aria-label="Recovery code" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" onInput={e => setV(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && use()} /><button class="btn primary" disabled={!v.trim() || busy} onClick={use}>Use this code</button><button class="btn" onClick={() => setEnter(false)}>Cancel</button></div> : <button class="btn" onClick={() => setEnter(true)}><KeyRound />I have a recovery code</button>}</section>;
}
/** An invite link: find the table, come in, and move on to its own address. */
function Invite({ code }) {
  const [err, setErr] = useState(null);
  useEffect(() => { let on = true; acceptInvite(M.cleanCode(code)).then(id => on && location.replace('#/r/' + id)).catch(e => on && setErr(explain(e))); return () => { on = false; }; }, [code]);
  return <div class="splash"><Microscope />{err ? <><h1 class="serif">You cannot come in with this link</h1><p>{err}</p><a class="btn primary" href="#/">Back to all histories</a></> : <p>Opening the invitation</p>}</div>;
}
function Room({ r, theme, flip, tour }) {
  const force = useForce(), [ctx] = useState(() => { const ui = makeUi(), store = r.k === 'g' ? new LocalStore(r.id) : new CloudStore(r.id); return { store, ui, leave: () => { location.hash = '/'; } }; });
  const { store, ui } = ctx;
  useEffect(() => { const a = store.sub(force), b = ui.sub(force), p = pending?.id === r.id ? pending.make : null; pending = null; clearDrafts(); store.open(p ? p('local') : undefined); document.fonts?.ready.then(() => { ctx.fonts = 1; force(); }); if (window.__test) window.__test.ctx = ctx; const c = autoBackup(store); setTable(store); return () => { setTable(null); a(); b(); c(); store.close(); }; }, []);
  useEffect(() => () => { document.title = 'Microscope'; }, []); // while the table is open, TurnAlert writes the title
  if (store.status === 'loading') return <div class="splash"><Microscope /><p>Setting the table</p></div>;
  if (store.status !== 'ready') return <div class="splash"><Microscope /><h1 class="serif">{store.status === 'missing' ? 'There is no history here' : 'Could not open this table'}</h1><p>{store.status === 'missing' ? (r.k === 'g' ? 'Solo histories stay in the browser they were made in. Export the file there and open it here.' : 'Check the code. The host may have deleted it.') : store.error}</p><a class="btn primary" href="#/">Back to all histories</a></div>;
  if (tour) return null; // the tour shows its own table; this one stays connected
  return <Ctx.Provider value={ctx}><Table theme={theme} flip={flip} /></Ctx.Provider>;
}
function App() {
  const [r, set] = useState(route()), [theme, flip] = useTheme(), on = useLesson(), tour = on === 'tour';
  useEffect(() => { const f = () => set(route()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return <>{tour && <Tour theme={theme} flip={flip} />}{r.k === 'home' || (r.k !== 'g' && !firebaseReady()) ? !tour && <Home theme={theme} flip={flip} /> : r.k === 't' ? <Invite code={r.id} key={r.id} /> : <Room key={r.k + r.id} r={r} theme={theme} flip={flip} tour={tour} />}{on === 'game' && <Learn />}<Toasts /><Asker /></>;
}
render(<App />, document.getElementById('app'));
if ('serviceWorker' in navigator && isSecureContext && /^https?:$/.test(location.protocol) && !window.__TAURI_INTERNALS__) navigator.serviceWorker.register('sw.js').catch(() => {});
