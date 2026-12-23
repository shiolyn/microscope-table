import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Microscope, Share2, Download, BookOpen, Settings, Star, ChevronLeft, ChevronRight, Hand, MousePointer2, RectangleVertical, RectangleHorizontal, Clapperboard, Pencil, MoveUpRight, Type, StickyNote, Crown, MessageCircle, X, Send, RotateCcw, RotateCw, ArrowLeftRight, Dices, Undo2, Redo2, Info, Check, Copy, Menu, Home as HomeIcon, Plus, PanelLeft, WifiOff, UserMinus, Printer, FileText, FileJson, GripHorizontal, Lock, Power } from 'lucide-preact';
import * as M from './model.js';
import { ls, siteUrl } from './store.js';
import { useT, Tone, Avatar, Who, Dots, Seg, Chips, Field, Text, LiveText, Modal, TonePick, AddLine, ThemeIcon, toast, ask, liveMap, isTyping, KIND, plural, useDrag } from './core.jsx';
import { HoverCard, RichView, openEntry } from './rich.jsx';
import { Canvas } from './canvas.jsx';
import { Timeline } from './timeline.jsx';
import { Codex } from './codex.jsx';
import { Stage, ScenePanel, sceneStatus, useScene } from './scene.jsx';
import { CardForm, SceneForm, EditForm, Inspector, FocusForm, LegacyForm, openForm } from './forms.jsx';

// ---------- header ----------
function Header({ theme, flip }) {
  const { store, ui, leave } = useT(), g = store.game, S = ui.s, [menu, setMenu] = useState(false);
  const acts = [['share', store.kind === 'cloud' ? 'Invite friends' : 'About this history', Share2], ['export', 'Export', Download], ['rules', 'Rules at a glance', BookOpen]];
  const unseen = M.activeScene(g) && S.level !== 'stage';
  const go = v => ui.set({ view: v, ...(v !== 'canvas' ? { level: S.level === 'stage' ? 'chronicle' : S.level } : {}) });
  return <>
    <button class="panel brand" onClick={leave} title="Back to all histories"><Microscope /><span><b>MICROSCOPE</b><small>A Fractal Role-Playing Game of Epic Histories</small></span></button>
    <div class="top-mid">
      <div class="panel bigpic"><span class="lab">Big picture</span>{store.canPlay && g.phase === 'play' ? <LiveText value={g.bigPicture} aria-label="Big picture" save={v => v && store.commit({ bigPicture: v })} /> : <b>{g.bigPicture || 'Not decided yet'}</b>}</div>
      <nav class="tabs">
        {S.view === 'canvas' && <Seg label="Zoom level" value={S.level} onChange={l => ui.set({ level: l, stageId: l === 'stage' ? M.activeScene(g)?.id || (M.cardOf(g, S.sel)?.type === 'scene' ? S.sel : null) : null })} options={[['eras', 'Eras'], ['chronicle', 'Chronicle'], ['stage', <>Stage{unseen && <i class="pip" title="A Scene is in play" />}</>]]} />}
        <Seg label="View" value={S.view} onChange={go} options={[['canvas', 'Canvas'], ['timeline', 'Timeline'], ['codex', <><span class="lg">Worldbuilding</span><span class="sm" aria-label="Worldbuilding">World</span></>]]} />
      </nav>
    </div>
    <div class={'panel topacts' + (menu ? ' open' : '')}><button class="icon menu-t" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      <div class="acts" onClick={() => setMenu(false)}><button class="icon only-s" onClick={leave}><HomeIcon /><span>All histories</span></button>{acts.map(([k, l, I]) => <button class="icon" key={k} aria-label={l} title={l} onClick={() => ui.set({ dlg: k })}><I /><span>{l}</span></button>)}<button class="icon" aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={flip}><ThemeIcon t={theme} /><span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span></button><button class="icon" aria-label="Settings" title="Settings" onClick={() => ui.set({ dlg: 'settings' })}><Settings /><span>Settings</span></button></div></div>
  </>;
}

// ---------- left column ----------
function Left() {
  const { store, ui } = useT(), g = store.game, S = ui.s, f = g.focuses?.[g.turn?.focus], round = g.turn?.round, past = M.sorted(g.focuses, 'at').filter(x => x.id !== g.turn?.focus).reverse(), [add, setAdd] = useState(false), pal = M.vals(g.palette);
  const legs = M.sorted(g.legacies, 'at'), fr = useRef(), pr = useRef();
  useLayoutEffect(() => { // centred on the screen, but never over the Focus card or the toolbar
    const f = () => { const el = pr.current, wide = innerWidth > 900; if (!el) return; if (!wide) { el.style.top = el.style.maxHeight = ''; return; } const top = 92 + fr.current.offsetHeight + 14, room = innerHeight - top - 104; el.style.maxHeight = room + 'px'; const h = Math.min(el.scrollHeight + 2, room); el.style.top = Math.max(top, Math.min((innerHeight - h) / 2, innerHeight - 104 - h)) + 'px'; };
    f(); const o = new ResizeObserver(f); o.observe(fr.current); [...(pr.current?.children || [])].forEach(c => o.observe(c)); addEventListener('resize', f); return () => { o.disconnect(); removeEventListener('resize', f); };
  });
  const side = k => <Chips cls={k} items={pal.filter(p => p.side === k).map(p => ({ id: p.id, label: p.text }))} onRemove={add ? id => store.commit({ ['palette/' + id]: null }) : null} />;
  return <><div class="panel focus" ref={fr}><span class="lab">Current focus</span><Star />{f ? <><b class="serif">{f.text}</b><small>Chosen by {g.players?.[f.by]?.name}, round {f.round}</small></> : <><b class="serif none">{g.phase === 'setup' ? 'Setting up' : 'Not chosen yet'}</b><small>{g.phase === 'setup' ? 'The first Focus comes after setup' : `${g.players?.[g.turn.lens]?.name} is the Lens, round ${round}`}</small></>}</div>
    {S.left ? <div class="panel left" ref={pr}><header><h4>Palette</h4><button class="icon ghost" aria-label="Fold Palette and Legacies" onClick={() => ui.set({ left: false })}><ChevronLeft /></button></header>
      <h5 class="yes">Yes, allowed</h5>{side('yes')}{!pal.some(p => p.side === 'yes') && <p class="hint">Nothing added.</p>}<h5 class="no">No, banned</h5>{side('no')}{!pal.some(p => p.side === 'no') && <p class="hint">Nothing banned.</p>}
      {store.canPlay && g.phase === 'play' && (add ? <PaletteAdd done={() => setAdd(false)} /> : <button class="link" onClick={() => setAdd(true)}>Change the Palette</button>)}
      <hr /><h4>Legacies</h4>{legs.length ? <ul class="diamonds">{legs.map(l => { const e = M.vals(g.codex).find(x => M.fold(x.name) === M.fold(l.text)); return <li key={l.id}>{e ? <button class="link" onClick={() => openEntry(ui, e.id)}>{l.text}</button> : l.text}{!M.isSolo(g) && <small> {g.players?.[l.by]?.name}</small>}</li>; })}</ul> : <p class="hint">The first one is chosen at the end of a Focus.</p>}
      <hr /><h4>Focus history</h4>{past.length ? <ul class="plain">{past.map(p => <li key={p.id}>{p.text}</li>)}</ul> : <p class="hint">Earlier Focuses are kept here.</p>}
    </div> : <button class="panel rail" ref={pr} onClick={() => ui.set({ left: true })} aria-label="Open Palette and Legacies"><ChevronRight /><span>Palette and Legacies</span></button>}</>;
}
function PaletteAdd({ done }) {
  const { store } = useT(), [side, setSide] = useState('yes');
  return <div class="paladd"><Seg small label="Column" value={side} onChange={setSide} options={[['yes', 'Yes'], ['no', 'No']]} /><AddLine placeholder={side === 'yes' ? 'Allow' : 'Ban'} onAdd={t => store.commit({ ['palette/' + M.rid()]: { side, text: t, pid: store.pid, at: Date.now() } })} />{done && <><small class="hint">Only change this mid-game if the whole table agrees.</small><button class="btn mini" onClick={done}>Done</button></>}</div>;
}

// ---------- setup ----------
function Setup() {
  const t = useT(), { store, ui } = t, g = store.game, me = store.pid, step = g.setupStep || 0, st = M.seats(g), solo = M.isSolo(g), [seeds, setSeeds] = useState(null), [fold, setFold] = useState(false);
  const names = ['Big picture', 'Bookends', 'Palette', 'First pass'], go = n => store.commit({ setupStep: n }), s = g.periods.start, e = g.periods.end, count = M.paletteTurn(g), min = Math.min(...Object.values(count)), mineAhead = count[me] > min && !solo;
  const start = async () => { const wait = st.filter(p => !g.firstPass?.[p.id]); if (wait.length && !(await ask({ title: 'Start without the full first pass?', lines: [`${wait.map(w => (w.id === me ? 'You' : w.name)).join(', ')} did not add a card yet.`], yes: 'Start anyway' }))) return; store.commit({ phase: 'play', turn: { round: 1, lens: ui.s.lens && st.some(p => p.id === ui.s.lens) ? ui.s.lens : st[0].id, step: 'focus', i: 0 } }); };
  const bk = (k, p, l) => <div class={'bk ' + p.tone}><h4>{l}</h4><Field label="On the card"><LiveText live value={p.title} act={{ k: 'edit', id: k }} save={v => store.commit({ [`periods/${k}/title`]: v })} placeholder={k === 'start' ? 'How does the history begin?' : 'How does it end?'} /></Field><Field label="What happens"><LiveText live area rows={2} value={p.desc} act={{ k: 'edit', id: k }} save={v => store.commit({ [`periods/${k}/desc`]: v })} /></Field><TonePick value={p.tone} oracle={solo} mood={g.settings?.mood} onChange={v => store.commit({ [`periods/${k}/tone`]: v })} /></div>;
  if (fold) return <button class="panel setup folded" onClick={() => setFold(false)}>Setup: {names[step]}<span class="btn mini">Open</span></button>;
  return <section class="panel setup" aria-label="Setup"><header><ol class="steps">{names.map((n, i) => <li key={n} class={i === step ? 'on' : i < step ? 'done' : ''}><button disabled={i > step || !store.canPlay} aria-label={n} onClick={() => go(i)}><span>{n}</span></button></li>)}</ol><button class="icon ghost" aria-label="Fold setup" title="Fold" onClick={() => setFold(true)}><ChevronLeft style={{ transform: 'rotate(-90deg)' }} /></button></header>
    {!store.canPlay ? <p class="hint">{me ? 'Setup goes on with the next session.' : 'The table is setting up.'}</p> : step === 0 ? <><p>Sum up the whole history in one sentence. Think big, and leave the details for later.{!solo && ' Decide this one together.'}</p><LiveText live area rows={2} class="serif bigin" value={g.bigPicture} aria-label="Big picture" placeholder="An ancient empire rises and falls" save={v => store.commit({ bigPicture: v })} />
      <div class="sugg">{seeds?.map(x => <button key={x} onClick={() => store.commit({ bigPicture: x })}>{x}</button>)}</div><footer><button class="btn" onClick={() => setSeeds(M.SEEDS.slice().sort(() => Math.random() - 0.5).slice(0, 3))}><Dices />{seeds ? 'Other ideas' : 'Give me ideas'}</button><button class="btn primary" onPointerDown={() => document.activeElement?.blur()} disabled={!g.bigPicture} onClick={() => go(1)}>Next: Bookends</button></footer></>
      : step === 1 ? <><p>Describe the first and the last Period. Everything you play happens between them. Their tones do not have to match.</p><div class="two">{bk('start', s, 'Start')}{bk('end', e, 'End')}</div><footer><button class="btn" onClick={() => go(0)}>Back</button><button class="btn primary" onPointerDown={() => document.activeElement?.blur()} disabled={!s.title || !e.title} onClick={() => go(2)}>Next: Palette</button></footer></>
        : step === 2 ? <><p>Put something in Yes when others would not expect it. Put something in No when they would, and you do not want it. {solo ? 'Use it to set your own limits.' : 'Go around one item at a time and talk it over. This is the last thing you decide as a group.'}</p>
          <div class="two pal"><div><h5 class="yes">Yes, allowed</h5><Chips cls="yes" items={M.vals(g.palette).filter(p => p.side === 'yes').map(p => ({ id: p.id, label: p.text }))} onRemove={id => store.commit({ ['palette/' + id]: null })} /></div><div><h5 class="no">No, banned</h5><Chips cls="no" items={M.vals(g.palette).filter(p => p.side === 'no').map(p => ({ id: p.id, label: p.text }))} onRemove={id => store.commit({ ['palette/' + id]: null })} /></div></div>
          {mineAhead ? <p class="note"><Info />You are one ahead. Wait until the others added something or passed.</p> : <PaletteAdd />}
          {!solo && <p class="hint">{st.map(p => `${p.name} ${count[p.id]}`).join(', ')}. When somebody has nothing to add, the Palette is done.</p>}
          <footer><button class="btn" onClick={() => go(1)}>Back</button><button class="btn primary" onClick={() => go(3)}>Palette is done</button></footer></>
          : <><p>{solo ? 'Add one Period or Event, or start right away.' : 'Group decisions are over. Everyone adds one Period or one Event, in any order, without help from the others.'}</p>
            <div class="passes">{st.map(p => <span key={p.id} class={g.firstPass?.[p.id] ? 'in' : ''}><Avatar p={p} size={26} />{p.name}{g.firstPass?.[p.id] ? <Check /> : <Dots />}</span>)}</div>
            <div class="row"><button class="btn" onClick={() => openForm(t, 'period')}><Plus />Period</button><button class="btn" onClick={() => openForm(t, 'event')}><Plus />Event</button></div>
            {!solo && <Field label="First Lens" hint="If someone is teaching the game, they go first."><select value={ui.s.lens || st[0].id} onChange={x => ui.set({ lens: x.currentTarget.value })}>{st.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></Field>}
            <footer><button class="btn" onClick={() => go(2)}>Back</button><button class="btn primary" onClick={start}>Start playing</button></footer></>}
  </section>;
}

// ---------- what happens now ----------
const WORD = { period: 'a Period', event: 'an Event', scene: 'a Scene', focus: 'the Focus', legacy: 'a Legacy' };
export function actText(g, a) { if (!a) return null; return a.k === 'write' ? `is writing ${WORD[a.kind]}` : a.k === 'edit' ? `is editing ${M.cardName(M.cardOf(g, a.id))}` : a.k === 'cast' ? 'is choosing a character' : a.k === 'thought' ? 'is writing a thought' : a.k === 'line' ? 'is writing in the Scene' : a.k === 'chat' ? 'is typing in chat' : null; }
function Now() {
  const t = useT(), { store, ui } = t, g = store.game, S = ui.s, me = store.pid;
  if (store.kind === 'cloud' && !store.live) return <div class="panel now" role="status"><Lock /><span>{store.runs ? 'No session is running. The cards are read-only.' : 'Read-only until the host starts a session.'}</span>{store.runs && <button class="btn mini primary" onClick={() => store.startSession()}>Start session</button>}</div>;
  if (g.phase !== 'play') return null;
  const sc = M.activeScene(g), a = M.actorId(g), my = a === me, p = g.players?.[a], turn = g.turn, made = M.madeList(g), seq = M.sequence(g)[turn.i || 0], solo = M.isSolo(g), Btn = (l, f, pri = true) => <button key={l} class={'btn mini ' + (pri ? 'primary' : '')} onClick={f}>{l}</button>;
  const busy = Object.entries(store.peers).filter(([u, v]) => u !== store.cid && v.act && v.act.k !== 'chat').map(([, v]) => ({ p: g.players?.[v.pid], id: v.pid, t: actText(g, v.act) })).filter(x => x.t && x.p);
  const actor = busy.find(b => b.id === a);
  let body; if (sc && solo && S.level === 'stage') return null;
  if (sc) body = <><Clapperboard /><span>{solo ? 'Scene in play' : sceneStatus(g, sc, me)}</span>{S.level !== 'stage' && Btn('Go to Stage', () => ui.set({ view: 'canvas', level: 'stage', stageId: sc.id }))}</>;
  else if (!my) body = <><Avatar p={p} size={22} /><span>{actor ? <><Who p={p} /> {actor.t}<Dots /></> : <><Who p={p} /> {turn.step === 'focus' ? 'is choosing the Focus' : turn.step === 'legacy' ? 'is choosing a Legacy' : turn.step === 'explore' ? 'is exploring a Legacy' : 'is deciding'}</>}</span><small>No suggestions, just listen</small></>;
  else if (turn.step === 'focus') body = <><Star /><span>{solo ? `Round ${turn.round}. Choose a Focus.` : 'You are the Lens. Choose the Focus.'}</span>{S.panel?.form !== 'focus' && Btn('Choose Focus', () => ui.set({ panel: { form: 'focus' }, sel: null }))}</>;
  else if (turn.step === 'legacy') body = <><Crown /><span>{solo ? 'Choose a Legacy to keep in the spotlight.' : 'You sit right of the Lens. Choose a Legacy.'}</span>{S.panel?.form !== 'legacy' && Btn('Choose Legacy', () => ui.set({ panel: { form: 'legacy' }, sel: null }))}</>;
  else { const end = () => { ui.set({ panel: S.panel?.edit ? S.panel : null }); store.commit(M.endTurnPatch(g)); }, more = seq?.nest && made.length === 1 && M.typeOf(g, made[0].id) !== 'scene' && turn.step === 'make', k = more && (M.typeOf(g, made[0].id) === 'period' ? 'event' : 'scene');
    body = <><Avatar p={p} size={22} /><span>{turn.step === 'explore' ? (made.length ? 'Legacy explored.' : 'Explore a Legacy with an Event or a dictated Scene.') : made.length ? (more ? `You may add ${WORD[k]} inside it.` : 'Done?') : solo ? `Turn ${(turn.i || 0) + 1} of ${M.sequence(g).length}. Make a Period, Event or Scene.` : 'Your turn. Make a Period, Event or Scene.'}</span>{more && Btn(`Add ${WORD[k]}`, () => openForm(t, k, k === 'event' ? { period: made[0].id } : { event: made[0].id }), false)}{made.length ? Btn(turn.step === 'explore' ? 'Finish round' : 'End turn', end) : null}</>; }
  const others = busy.filter(b => b.id !== a || sc);
  return <div class="panel now" role="status">{body}{others.length > 0 && <span class="also">{others.map(b => <span key={b.id}><Who p={b.p} /> {b.t}<Dots /></span>)}</span>}</div>;
}
function DropOffer() {
  const { store } = useT(), g = store.game, dr = g.legacyDrop, me = store.pid, [no, setNo] = useState(''); if (!dr || dr.by === me || no === dr.key || !store.canPlay) return null; const mine = M.vals(g.legacies).find(l => l.by === me);
  return <div class="panel offer"><span><Who p={g.players?.[dr.by]} /> let go of the Legacy "{dr.text}".</span><button class="btn mini primary" onClick={() => store.commit({ ['legacies/' + M.rid()]: { text: dr.text, by: me, at: Date.now() }, ...(mine ? { ['legacies/' + mine.id]: null } : {}), legacyDrop: mine ? { text: mine.text, by: me, at: mine.at, key: mine.id } : null })}>{mine ? `Take it, drop "${mine.text}"` : 'Take it'}</button><button class="btn mini" onClick={() => setNo(dr.key)}>No thanks</button></div>;
}

// ---------- turn bar ----------
function TurnBar() {
  const { store, ui } = useT(), g = store.game, st = M.seats(g), sc = M.activeScene(g), a = M.actorId(g), rev = sc && !M.isSolo(g) && sc.status !== 'playing', lens = g.turn?.lens, cur = sc ? M.sceneWaiting(g, sc)?.id : a, on = id => store.kind === 'local' || Object.values(store.peers).some(v => v.pid === id), ord = rev ? M.sceneOrder(g, sc.maker).map(p => p.id) : [], solo = M.isSolo(g), seq = M.sequence(g);
  const chat = M.vals(g.chat).filter(c => c.at > ui.s.lastSeenChat && c.by !== store.pid).length, expl = ui.s.dlg === 'turns';
  const typing = id => Object.entries(store.peers).some(([u, v]) => u !== store.cid && v.pid === id && v.act);
  return <div class="panel turnbar"><button class={'orderbtn' + (rev ? ' rev' : '')} aria-expanded={expl} onClick={() => ui.set({ dlg: expl ? null : 'turns' })} title="See the order and why it works this way"><b>{solo ? 'Solo' : 'Turn order'}</b>{!solo && (rev ? <RotateCcw /> : <RotateCw />)}<small>{g.phase === 'setup' ? 'Setup' : rev ? 'Reversed for the Scene' : g.turn.step === 'make' ? `Turn ${(g.turn.i || 0) + 1} of ${seq.length}` : g.turn.step === 'focus' ? 'Focus' : 'Legacies'}</small></button>
    <div class="seats">{st.map(p => { const l = M.vals(g.legacies).filter(x => x.by === p.id); return <div class={'seat' + (cur === p.id ? ' cur' : '')} key={p.id} style={{ '--c': p.color }}><span class="av"><Avatar p={p} size={34} ring={cur === p.id} on={on(p.id)} />{lens === p.id && !solo && <em class="lens"><Crown />Lens</em>}{rev && <i class="n">{ord.indexOf(p.id) + 1}</i>}</span><span class="sn"><b>{p.name}{typing(p.id) && <Dots />}</b><small>{l.length ? `${l.length > 1 ? 'Legacies' : 'Legacy'}: ${l.map(x => x.text).join(', ')}` : on(p.id) ? 'No Legacy yet' : 'Away'}</small></span></div>; })}</div>
    {!solo && <button class="btn primary chatbtn" aria-expanded={ui.s.chat} onClick={() => ui.set({ chat: !ui.s.chat, lastSeenChat: Date.now() })}><MessageCircle /><span>Chat</span>{chat > 0 && !ui.s.chat && <i class="badge">{chat}</i>}</button>}
    {g.settings?.oracle && <button class="btn oracbtn" aria-expanded={ui.s.oracle} onClick={() => ui.set({ oracle: !ui.s.oracle })}><Dices /><span>Oracle</span></button>}
  </div>;
}
function Turns() {
  const { store, ui } = useT(), g = store.game, st = M.seats(g), seq = M.sequence(g), t = g.turn, sc = M.activeScene(g), solo = M.isSolo(g), n = id => g.players?.[id]?.name, close = () => ui.set({ dlg: null }), ref = useRef();
  useEffect(() => { const f = e => { if (!ref.current?.contains(e.target) && !e.target.closest?.('.orderbtn,.scrim')) close(); }, k = e => e.key === 'Escape' && close(); addEventListener('pointerdown', f); addEventListener('keydown', k); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', k); }; }, []);
  const stepIx = !t ? -1 : t.step === 'focus' ? 0 : t.step === 'make' ? 1 + (t.i || 0) : t.step === 'legacy' ? 1 + seq.length : 2 + seq.length, right = t && M.rightOf(g, t.lens)?.id;
  const rows = t ? [[t.lens, 'chooses the Focus'], ...seq.map((s, i) => [s.pid, s.nest ? (i ? 'has the last word, up to two nested things' : 'makes one thing, or two nested') : 'makes one thing']), [right, 'chooses a Legacy'], [right, 'explores a Legacy']] : [];
  return <div class="panel turns" ref={ref} role="dialog" aria-label="Turn order"><header class="phead"><h2>{sc && !solo && sc.status !== 'playing' ? 'Scene order, reversed' : `Round ${t?.round || 1}`}</h2><button class="icon ghost" aria-label="Close" onClick={close}><X /></button></header>
    {!t ? <p>During setup you decide together, in any order. Turns begin with the first Focus.</p> : sc && !solo && sc.status !== 'playing' ? <><ol class="tlist">{M.sceneOrder(g, sc.maker).map(p => <li key={p.id} class={M.sceneWaiting(g, sc)?.id === p.id ? 'now' : ''}><Avatar p={p} size={22} />{p.name}{p.id === sc.maker && <small>made the Scene</small>}</li>)}</ol><h4>Why does it run backwards?</h4><p>Choosing characters and revealing thoughts goes around to the right, starting next to the player who made the Scene. The person who played just before gets the first say, so they can carry their own idea into the Scene. The maker chooses last.</p></>
      : <><ol class="tlist">{rows.map(([p, l], i) => <li key={i} class={i === stepIx ? 'now' : i < stepIx ? 'past' : ''}><Avatar p={g.players?.[p]} size={22} /><span>{solo ? l.replace(/^./, c => c.toUpperCase()) : <><b>{n(p)}</b> {l}</>}</span>{i < stepIx && <Check />}</li>)}</ol>
        {st.length === 2 && <><h4>Why five turns for two players?</h4><p>With two people a Focus is over almost at once and one of you makes most of it. Going around a second time gives the other player a fair share and keeps you on one topic for longer. The Lens makes only one thing on the middle turn.</p><label class="check"><input type="checkbox" checked={g.settings?.extendTwo !== false} disabled={!store.runs} onChange={e => store.commit({ 'settings/extendTwo': e.currentTarget.checked })} />Use the longer round</label></>}
        {!solo && <><h4>Why does the Lens go first and last?</h4><p>The Lens chose the topic, so they get to open it and have the final word. Two nested things means an Event with a Scene in it, or a Period with an Event in it.</p></>}
        {solo && <><h4>How a solo round works</h4><p>Choose a Focus, take a few turns, then keep and explore a Legacy. On the first and last turn you may add two nested things. Change the number of turns in Settings.</p></>}
        {store.canPlay && <button class="btn full" onClick={async () => { if (await ask({ title: 'Skip to the next step?', lines: [`This ends ${M.actorId(g) === store.pid ? 'your' : n(M.actorId(g)) + "'s"} part. Use it when someone is away.`], yes: 'Skip' })) { store.commit(M.endTurnPatch(g)); close(); } }}>Skip to the next step</button>}</>}
  </div>;
}

// ---------- tools ----------
function Tools() {
  const t = useT(), { store, ui } = t, S = ui.s, g = store.game, T = (k, l, I, key) => <button class={'tool' + (S.tool === k ? ' on' : '')} aria-pressed={S.tool === k} title={`${l} (${key})`} onClick={() => ui.set({ tool: S.tool === k && k !== 'select' ? 'select' : k })}><I /><span>{l}</span></button>, A = (k, l, I) => <button class="tool" title={`New ${l.slice(1)}`} onClick={() => openForm(t, k)}><I /><span>{l}</span></button>;
  if (!store.pid) return <div class="panel tools"><p class="hint">You are watching. Take a seat to play.</p><button class="btn mini primary" onClick={() => ui.set({ dlg: 'join' })}>Take a seat</button></div>;
  const ok = store.canPlay && (g.phase === 'play' || g.setupStep === 3), can = store.canPlay;
  const arrow = v => { ui.set({ arrow: v }); ls.set('arrow', v); };
  return <div class="toolwrap">{S.tool === 'arrow' && <div class="panel toolopts"><span class="lab">Arrow</span><Seg small label="Arrow line" value={S.arrow} onChange={arrow} options={[['solid', 'Solid', <i class="ln" />], ['dash', 'Dashed', <i class="ln d" />]]} /></div>}<div class="panel tools" role="toolbar" aria-label="Canvas tools">{T('pan', 'Pan', Hand, 'H')}{T('select', 'Select', MousePointer2, 'V')}{ok && <><i class="vr" />{A('period', '+Period', RectangleVertical)}{A('event', '+Event', RectangleHorizontal)}{A('scene', '+Scene', Clapperboard)}</>}<i class="vr" />{can && <>{T('pen', 'Draw', Pencil, 'P')}{T('arrow', 'Arrow', MoveUpRight, 'A')}{T('text', 'Text', Type, 'T')}</>}{T('sticky', 'Note', StickyNote, 'N')}<i class="vr" /><button class="tool slim" disabled={!store.undos.length} title="Undo your last change (Ctrl+Z)" aria-label="Undo" onClick={() => store.undo()}><Undo2 /></button><button class="tool slim" disabled={!store.redos.length} title="Redo" aria-label="Redo" onClick={() => store.redo()}><Redo2 /></button></div></div>;
}

// ---------- chat and oracle ----------
function Chat() {
  const { store, ui } = useT(), g = store.game, me = store.pid, [v, set] = useState(''), box = useRef(), l = M.sorted(g.chat, 'at'), a = M.actorId(g), dr = useDrag('chat'), typing = Object.entries(store.peers).filter(([u, x]) => u !== store.cid && x.act?.k === 'chat').map(([, x]) => g.players?.[x.pid]?.name);
  useEffect(() => { box.current.scrollTop = 1e6; }, [l.length]);
  const send = () => { if (!v.trim()) return; const p = { ['chat/' + M.rid()]: { t: v.trim(), by: me, at: Date.now() } }; if (l.length > 200) l.slice(0, 20).forEach(x => (p['chat/' + x.id] = null)); store.commit(p, { undo: false }); set(''); store.setAct(null); };
  return <section class="panel chat" aria-label="Chat" ref={dr.ref} style={dr.style}><header class="phead grab" onPointerDown={dr.down} onDblClick={dr.reset} title="Drag to move. Double-click to put it back."><GripHorizontal /><h2>Chat</h2><button class="icon ghost" aria-label="Close chat" onClick={() => ui.set({ chat: false, lastSeenChat: Date.now() })}><X /></button></header>
    {g.phase === 'play' && a !== me && !M.activeScene(g) && <p class="note"><Info />{g.players?.[a]?.name} is deciding. Questions are welcome, ideas are not.</p>}
    <div class="msgs" ref={box}>{l.length ? l.map((m, i) => <div class={'msg' + (m.by === me ? ' me' : '')} key={m.id} style={{ '--c': g.players?.[m.by]?.color }}>{l[i - 1]?.by !== m.by && <small>{g.players?.[m.by]?.name || 'Someone'}</small>}<p>{m.t}</p></div>) : <p class="empty">For when you cannot talk, or do not want to interrupt.</p>}</div>
    {typing.length > 0 && <small class="hint">{typing.join(', ')} typing<Dots /></small>}
    {me && <div class="compose"><Text area rows={1} value={v} aria-label="Message" placeholder="Write a message" onInput={x => { set(x); store.setAct(x ? { k: 'chat' } : null); }} onBlur={() => store.act?.k === 'chat' && store.setAct(null)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} /><button class="btn primary" aria-label="Send" onClick={send}><Send /></button></div>}</section>;
}
function Oracle() {
  const { store, ui } = useT(), g = store.game, mood = g.settings?.mood || 5, [tab, setTab] = useState('idea'), [idea, setIdea] = useState(null), [tone, setTone] = useState(null), [odds, setOdds] = useState(5), [q, setQ] = useState(''), [yn, setYn] = useState(null), dr = useDrag('oracle');
  return <section class="panel oracle" aria-label="Oracle" ref={dr.ref} style={dr.style}><header class="phead grab" onPointerDown={dr.down} onDblClick={dr.reset} title="Drag to move. Double-click to put it back."><GripHorizontal /><h2>Oracle</h2><button class="icon ghost" aria-label="Close oracle" onClick={() => ui.set({ oracle: false })}><X /></button></header>
    <Seg small label="Oracle tool" value={tab} onChange={setTab} options={[['idea', 'Idea'], ['tone', 'Tone'], ['yesno', 'Yes or no']]} />
    {tab === 'idea' && <>{idea ? <div class="idea"><span class="lab">{idea.domain}</span><p class="serif">{idea.who.replace(/^./, c => c.toUpperCase())} {idea.verb} {idea.what}.</p><small>{idea.twist}</small></div> : <p class="hint">Stuck? Roll a spark and bend it until it fits your history. Ignore any part you do not need.</p>}<button class="btn full" onClick={() => setIdea(M.inspire())}><Dices />{idea ? 'Roll again' : 'Roll an idea'}</button><details><summary>Question starters</summary><ul class="plain">{M.STARTERS.map(s => <li key={s}>{s}</li>)}</ul></details></>}
    {tab === 'tone' && <><p class="hint">Roll a d10. {mood} or less is Light, more is Dark.</p>{tone && <div class={'dieres ' + (tone <= mood ? 'light' : 'dark')}><b>{tone}</b><span><Tone t={tone <= mood ? 'light' : 'dark'} />{tone <= mood ? 'Light' : 'Dark'}</span></div>}<button class="btn full" onClick={() => setTone(M.d(10))}><Dices />Roll d10</button><label class="range"><span>Mood {mood}</span><input type="range" min="1" max="9" value={mood} onChange={e => store.commit({ 'settings/mood': +e.currentTarget.value }, { undo: false })} /></label><small class="hint">Raise it for a brighter history, lower it for a grim one.</small></>}
    {tab === 'yesno' && <><Field label="Ask something"><Text value={q} onInput={setQ} placeholder="Does the old king know?" /></Field><label class="range"><span>Yes on 1 to {odds}</span><input type="range" min="1" max="9" value={odds} onInput={e => setOdds(+e.currentTarget.value)} /></label>{yn && <div class="dieres"><b>{yn}</b><span>{yn <= odds ? 'Yes' : 'No'}{yn === odds || yn === odds + 1 ? ', but only just' : ''}</span></div>}<button class="btn full" onClick={() => setYn(M.d(10))}><Dices />Roll d10</button></>}
  </section>;
}

// ---------- dialogs ----------
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied.'); } catch { toast('Select the text and copy it by hand.'); } };
const file = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const inviteUrl = code => siteUrl() + '#/t/' + code;
function Share() {
  const { store, ui } = useT(), g = store.game, close = () => ui.set({ dlg: null }), code = g.invite, url = inviteUrl(code), local = /^(file:|http:\/\/(localhost|127))/.test(url);
  if (store.kind === 'local') return <Modal title="A solo history" onClose={close}><p>This history lives in this browser. Nobody else can see it.</p><p>To move it to another device, export it as a file and open that file there. To play with friends, start a new shared table from the home page.</p><div class="row end"><button class="btn" onClick={() => ui.set({ dlg: 'export' })}><Download />Export</button></div></Modal>;
  return <Modal title="Invite friends" onClose={close}><Field label="Invite link"><div class="row tight"><input readOnly value={url} onFocus={e => e.currentTarget.select()} /><button class="btn primary" onClick={() => copy(url)}><Copy />Copy</button></div></Field><Field label="Or the table code"><div class="row tight"><input readOnly class="code" value={code} onFocus={e => e.currentTarget.select()} /><button class="btn" onClick={() => copy(code)}><Copy />Copy</button></div></Field>{local && <p class="note"><Info />This page is running on your own computer, so the link will not open for others. Put the site online first, or have them enter the code on their own copy.</p>}<p class="hint">Anyone with the link can sit down or watch. Three or four players works best, five is the most.</p>{store.isHost && <div class="row"><button class="btn" onClick={async () => { if (await ask({ title: 'Replace the invitation?', lines: ['The old link and code stop working. Everybody who is already here stays.'], yes: 'Make a new one' })) { await store.renewInvite(); toast('New invitation ready.'); } }}>Make a new link</button></div>}</Modal>;
}
function Export() {
  const { store, ui } = useT(), g = store.game, close = () => ui.set({ dlg: null }), base = (M.fold(g.bigPicture || 'history').replace(/[^a-z0-9]+/g, '-').slice(0, 50) || 'history').replace(/^-|-$/g, '');
  const json = async () => { const media = {}; for (const e of M.vals(g.codex)) for (const m of M.vals(e.media)) if (m.type === 'image') media[m.id] = await store.getMedia(m.id).catch(() => null); file(base + '.microscope.json', JSON.stringify({ app: 'microscope-table', v: 1, game: { ...g, chat: null }, media }), 'application/json'); };
  return <Modal title="Export" onClose={close}><div class="choices"><button onClick={json}><FileJson /><span><b>Full copy</b><small>Everything, images included. Open it again from the home page.</small></span></button><button onClick={() => file(base + '.md', M.toMarkdown(g), 'text/markdown')}><FileText /><span><b>Readable text</b><small>The history from start to end, as Markdown.</small></span></button><button onClick={() => { close(); setTimeout(() => print(), 150); }}><Printer /><span><b>Print or save as PDF</b><small>A clean page of the whole history.</small></span></button></div></Modal>;
}
function Rules() {
  const { ui } = useT();
  return <Modal title="Rules at a glance" onClose={() => ui.set({ dlg: null })}><div class="rules">
    <h3>The idea</h3><p>You build a history from the outside in. You already know how it begins and ends. You play to find out what happened between, and why. Nobody wins, nobody owns anything, and nothing is ever closed: a ruined city can always be visited before its fall.</p>
    <h3>One round</h3><ol><li>The Lens chooses a Focus.</li><li>The Lens makes one thing, or two if one sits inside the other.</li><li>Everyone else makes one thing, going left.</li><li>The Lens makes one last thing, or two nested.</li><li>The player right of the Lens picks a Legacy, then explores one with an Event or a dictated Scene.</li><li>The next player to the left becomes the Lens.</li></ol>
    <h3>Three things to make</h3><ul><li><b>Period:</b> a whole era. Goes between two others.</li><li><b>Event:</b> one thing that happened in a Period. Always say how it ended.</li><li><b>Scene:</b> one moment in an Event that answers a Question.</li></ul><p>Every card is Light or Dark. You cannot be wrong, you only have to say why.</p>
    <h3>On your turn</h3><ul><li>Do not contradict what is known.</li><li>Relate it to the Focus.</li><li>Leave out what the Palette bans.</li><li>Decide alone. The others may ask what you mean, but they do not suggest.</li><li>Say it first, then write it.</li></ul>
    <h3>Playing a Scene</h3><ol><li>State the Question and set the stage.</li><li>Require or ban up to two characters each.</li><li>Going right, everyone picks a character, then reveals one thought.</li><li>Play. Shape the world through what your character notices. You decide what happens to your own character.</li><li>Stop as soon as the Question is answered and judge the tone together.</li></ol>
    <h3>Push</h3><p>If you like another idea better than what someone just described, Push. Others may add ideas of their own. Everyone votes at once with one to five fingers, on up to two ideas. You cannot Push another player's main character, only what happens to them.</p>
    <p class="meta">Microscope is by Ben Robbins, Lame Mage Productions. This is a home-made table for people who own the book: <a href="https://www.lamemage.com" target="_blank" rel="noopener noreferrer">lamemage.com</a></p></div></Modal>;
}
function SettingsDlg() {
  const { store, ui, leave } = useT(), g = store.game, s = g.settings || {}, me = store.me, solo = M.isSolo(g), set = (k, v) => store.commit({ ['settings/' + k]: v }, { undo: false }), host = !!store.isHost, st = M.seats(g), watchers = Object.entries(g.members || {}).filter(([, m]) => m.role === 'watcher').map(([u]) => u);
  const remove = async (id, name) => { if (await ask({ title: `Remove ${name} from the table?`, lines: ['They can no longer open it, and the invitation is replaced. Everybody else stays. Their cards stay in the history.'], yes: 'Remove', danger: true })) { await store.kick(id); toast(`${name} was removed. The old invite link no longer works.`); } };
  return <Modal title="Settings" onClose={() => ui.set({ dlg: null })}>
    {me && <><h3>You</h3><div class="two"><Field label="Name"><LiveText value={me.name} maxLength={24} save={v => { if (v) { store.commit({ [`players/${me.id}/name`]: v }); ls.set('name', v); } }} /></Field><div class="field"><span class="lab">Color</span><div class="swatches">{M.PLAYER_COLORS.map(c => { const by = st.find(p => p.color === c && p.id !== me.id); return <button key={c} style={{ '--c': c }} class={me.color === c ? 'on' : ''} disabled={!!by} title={by ? `Taken by ${by.name}` : ''} aria-label={'Color ' + c} aria-pressed={me.color === c} onClick={() => store.commit({ [`players/${me.id}/color`]: c })} />; })}</div></div></div></>}
    <h3>This table</h3>
    <fieldset class="plainset" disabled={!solo && !store.runs}>{!solo && !store.runs && <p class="hint">Only the host and players who may run sessions change these.</p>}<div class="field"><span class="lab">When something breaks a rule</span><Seg label="Rule reminders" value={s.guide || 'guide'} onChange={v => set('guide', v)} options={[['guide', 'Remind me'], ['strict', 'Do not allow it'], ['off', 'Stay quiet']]} /></div>
    {solo ? <><label class="range"><span>Turns in each Focus: {s.soloTurns || 3}</span><input type="range" min="1" max="6" value={s.soloTurns || 3} onChange={e => set('soloTurns', +e.currentTarget.value)} /></label><label class="range"><span>Legacies you can keep: {s.legacyCap || 3}</span><input type="range" min="1" max="6" value={s.legacyCap || 3} onChange={e => set('legacyCap', +e.currentTarget.value)} /></label></> : <><label class="check"><input type="checkbox" checked={!!s.oracle} onChange={e => set('oracle', e.currentTarget.checked)} />Show the Oracle (dice and ideas) at this table</label><label class="check"><input type="checkbox" checked={s.extendTwo !== false} onChange={e => set('extendTwo', e.currentTarget.checked)} />Longer rounds when only two people play</label></>}</fieldset>
    {!solo && <><h3>Players</h3><ul class="seatlist">{st.map((p, i) => <li key={p.id}><Avatar p={p} size={26} /><b>{p.name}</b><small>{[p.id === me?.id && 'you', g.hostUid === p.id && 'host', g.managers?.[p.id] && 'may run sessions'].filter(Boolean).join(', ')}</small><span class="grow" />{host && <button class="icon ghost" aria-label={`Move ${p.name} up`} title="Move up in the turn order" disabled={!i} onClick={() => store.commit({ [`players/${p.id}/ord`]: st[i - 1].ord, [`players/${st[i - 1].id}/ord`]: p.ord })}><ArrowLeftRight style={{ transform: 'rotate(90deg)' }} /></button>}
      {host && p.id !== me?.id && <><label class="check slim"><input type="checkbox" checked={!!g.managers?.[p.id]} onChange={e => store.setManager(p.id, e.currentTarget.checked)} />May run sessions</label><button class="icon ghost danger" title="Remove from the table" aria-label={`Remove ${p.name}`} onClick={() => remove(p.id, p.name)}><UserMinus /></button></>}</li>)}</ul>
      {watchers.length > 0 && <p class="hint">Watching: {watchers.length}{host && <> <button class="link" onClick={async () => { if (await ask({ title: 'Send all watchers away?', lines: ['They can come back with a new invitation only.'], yes: 'Send them away', danger: true })) for (const w of watchers) await store.kick(w); }}>Send them away</button></>}</p>}
      {host && M.has(g.banned) && <><h3>Blocked</h3><ul class="seatlist">{Object.keys(g.banned).map(u => <li key={u}><b>{g.players?.[u]?.name || 'A watcher'}</b><span class="grow" /><button class="btn mini" onClick={() => store.unban(u)}>Unblock</button></li>)}</ul></>}
      <h3>Session</h3><label class="range"><span>Ends by itself after {s.idleMin || 60} quiet minutes</span><input type="range" min="15" max="240" step="15" disabled={!store.runs} value={s.idleMin || 60} onChange={e => set('idleMin', +e.currentTarget.value)} /></label></>}
    <h3>History</h3><div class="row"><button class="btn" onClick={leave}>Back to all histories</button>{store.kind === 'cloud' && store.runs && store.live && <button class="btn" onClick={async () => { if (await ask({ title: 'End the session?', lines: ['The cards become read-only until the next session. Worldbuilding stays open.', ...(g.phase === 'play' && g.turn?.step !== 'focus' ? ['The book suggests finishing the round and its Legacy phase first.'] : [])], yes: 'End session' })) { await store.endSession(); ui.set({ dlg: null, panel: null }); } }}><Power />End the session</button>}{store.kind === 'cloud' && host && <button class="btn danger" onClick={async () => { if (await ask({ title: 'Delete this table for everyone?', lines: ['The history, the codex and all images are erased. This cannot be undone.'], yes: 'Delete for everyone', danger: true })) { await store.destroy(); leave(true); } }}>Delete this table</button>}</div>
  </Modal>;
}
export function Join() {
  const { store, ui } = useT(), g = store.game, was = g.players?.[store.uid], [name, setName] = useState(was?.name || ls.get('name', '')), st = M.seats(g), free = M.PLAYER_COLORS.filter(c => !st.some(p => p.color === c)), [color, setColor] = useState(free.includes(was?.color) ? was.color : free[0] || M.PLAYER_COLORS[0]), [busy, setBusy] = useState(false), full = st.length >= 5, close = () => ui.set({ dlg: null, watching: true });
  const go = async () => { setBusy(true); try { ls.set('name', name.trim()); await store.sit({ name: name.trim(), color, ord: was?.ord || Math.max(0, ...M.vals(g.players).map(p => p.ord || 0)) + 1 }); ui.set({ dlg: null, watching: false }); } catch { toast(store.error || 'Could not take the seat. Try again.'); } setBusy(false); };
  return <Modal title="Take a seat" onClose={close}><p class="serif joinpic">{g.bigPicture || 'A new history'}</p>
    <Field label="Your name"><Text value={name} maxLength={24} onInput={setName} autofocus onKeyDown={e => e.key === 'Enter' && name.trim() && go()} /></Field>
    <div class="field"><span class="lab">Color</span><div class="swatches">{M.PLAYER_COLORS.map(c => <button key={c} style={{ '--c': c }} class={color === c ? 'on' : ''} disabled={!free.includes(c) && free.length > 0} aria-pressed={color === c} aria-label={'Color ' + c} onClick={() => setColor(c)} />)}</div></div>
    {!was && st.length > 0 && <p class="hint">Played here before on another device? Do not take a new seat. Go to the home page and enter your recovery code.</p>}
    {g.phase === 'play' && !was && <p class="note"><Info />This history is already under way. The book advises against adding new players, because they missed what was said. Agree on it with the table first.</p>}{full && <p class="note"><Info />Five people are seated. More than that makes Scenes crowded.</p>}
    <div class="row end"><button class="btn" onClick={close}>Just watch</button><button class="btn primary" disabled={!name.trim() || busy} onClick={go}>Sit down</button></div></Modal>;
}
function PrintDoc() {
  const { store } = useT(), g = store.game;
  return <div class="printdoc"><h1>{g.bigPicture}</h1><p>{M.seats(g).map(p => p.name).join(', ')}</p>{M.vals(g.palette).length > 0 && <p><b>Yes:</b> {M.vals(g.palette).filter(p => p.side === 'yes').map(p => p.text).join(', ') || 'none'}<br /><b>No:</b> {M.vals(g.palette).filter(p => p.side === 'no').map(p => p.text).join(', ') || 'none'}</p>}
    {M.periodsOf(g).map(p => <section key={p.id}><h2>{p.tone === 'dark' ? '●' : '○'} {p.title}</h2><p>{p.desc}</p>{M.eventsOf(g, p.id).map(e => <div key={e.id}><h3>{e.tone === 'dark' ? '●' : '○'} {e.title}</h3><p>{e.desc}</p>{M.scenesOf(g, e.id).map(s => <blockquote key={s.id}><b>{s.tone === 'dark' ? '●' : '○'} {s.question}</b>{s.setting && <p><i>{s.setting}</i></p>}{s.text && <p>{s.text}</p>}{M.sorted(s.log, 'at').map(l => <p key={l.id}>{l.name && <b>{l.name}: </b>}{l.t}</p>)}<p><b>Answer:</b> {s.answer || 'Left unanswered'}</p></blockquote>)}</div>)}</section>)}
    {M.has(g.codex) && <><h2>Worldbuilding</h2>{Object.keys(M.CATS).map(k => { const l = M.vals(g.codex).filter(e => e.cat === k); return l.length ? <section key={k}><h3>{M.CATS[k]}</h3>{l.map(e => <div key={e.id}><p><b>{e.name}</b>{e.role && `, ${e.role}`}. {e.desc}{M.sorted(e.traits, 'n').map(x => ` ${x.k}: ${x.v}.`)}</p>{e.body && <RichView html={e.body} />}</div>)}</section> : null; })}</>}</div>;
}

export function Table({ theme, flip }) {
  const t = useT(), { store, ui } = t, g = store.game, S = ui.s, p = S.panel, act = g.activeScene, seen = useRef(act);
  useEffect(() => { if (!store.pid && store.kind === 'cloud' && !S.watching && S.dlg !== 'join') ui.set({ dlg: 'join' }); }, [store.pid]);
  useEffect(() => { // a new Scene pulls everyone at the canvas onto the Stage, unless they are writing
    if (act && act !== seen.current && M.activeScene(g)?.maker !== store.pid) { if (S.view === 'canvas' && !p) ui.set({ level: 'stage', stageId: act }); else toast(`${g.players?.[M.activeScene(g)?.maker]?.name || 'Someone'} started a Scene.`, ['Go to Stage', () => ui.set({ view: 'canvas', level: 'stage', stageId: act, panel: null })]); } seen.current = act;
  }, [act]);
  useEffect(() => { if (store.error) { toast(store.error); store.error = null; } });
  useEffect(() => { const k = e => { const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'; if (isTyping(e)) return; if (z) { e.preventDefault(); (e.shiftKey ? store.redo() : store.undo()) || toast('Nothing to undo.'); return; } if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.scrim')) return; const m = { h: 'pan', v: 'select', p: 'pen', a: 'arrow', t: 'text', n: 'sticky' }[e.key.toLowerCase()]; if (m && S.view === 'canvas' && store.pid && (store.canPlay || !['pen', 'arrow', 'text'].includes(m))) ui.set({ tool: m }); if (e.key === 'Escape') ui.set({ tool: 'select', sel: null }); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  const stage = S.view === 'canvas' && S.level === 'stage', dock = p?.form === 'focus' ? <FocusForm /> : p?.form === 'legacy' ? <LegacyForm /> : p?.form === 'scene' ? <SceneForm at={p} /> : p?.form ? <CardForm kind={p.form} at={p} key={p.form} /> : p?.edit ? <EditForm id={p.edit} key={p.edit} /> : S.view === 'canvas' && S.sel && g && M.cardOf(g, S.sel) ? <Inspector id={S.sel} /> : S.view === 'canvas' && !stage && M.activeScene(g) && innerWidth > 900 ? <ScenePanel /> : null;
  return <div lang={M.contentLang(g)} class={`app v-${S.view} l-${S.level}${dock ? ' has-dock' : ''}${p ? ' has-form' : ''}${S.left ? ' has-left' : ''}`}>
    <Header theme={theme} flip={flip} />
    {S.view === 'canvas' && <Canvas />}{S.view === 'timeline' && <Timeline />}{S.view === 'codex' && <Codex />}
    <div class="leftcol"><Left /></div>
    {stage && <Stage />}
    {g.phase === 'setup' && S.view === 'canvas' && !stage && <Setup />}
    {dock}
    <div class="bottom">{S.view === 'canvas' && !stage && <Tools />}<div class="bmid"><DropOffer /><Now /><TurnBar /></div></div>
    {S.dlg === 'turns' && <Turns />}{S.chat && <Chat />}{S.oracle && <Oracle />}
    {S.dlg === 'share' && <Share />}{S.dlg === 'export' && <Export />}{S.dlg === 'rules' && <Rules />}{S.dlg === 'settings' && <SettingsDlg />}{S.dlg === 'join' && !store.pid && <Join />}
    {store.kind === 'cloud' && !store.connected && <div class="panel offline" role="status"><WifiOff />Connection lost. Your changes are sent when it returns.</div>}
    <PrintDoc /><HoverCard />
  </div>;
}
