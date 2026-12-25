// From an empty table to the first Focus: the options of a new table, the lobby, and the setup everybody does together.
import { useState } from 'preact/hooks';
import { Check, ChevronLeft, Copy, Crown, Dices, Info, ListChecks, Plus, UserPlus } from 'lucide-preact';
import * as M from './model.js';
import { cap, lang } from './i18n.js';
import { useT, Avatar, Who, Dots, Seg, Chips, Field, Text, LiveText, TonePick, AddLine, Orn, ask, copy, inviteUrl } from './core.jsx';
import { Box } from './motion.jsx';
import { openForm } from './forms.jsx';
import { GUIDES, fillIn } from './seeds.js';

/** Is this player looking at the table right now? */
const useHere = () => { const { store } = useT(); return id => store.kind === 'local' || Object.values(store.peers).some(v => v.pid === id); };
/** The host and admins lead the setup. When none of them is here, everybody may. */
const useLead = () => { const { store } = useT(), g = store.game, here = useHere(); return store.canPlay && (store.runs || !M.seats(g).some(p => (p.id === g.hostUid || g.managers?.[p.id]) && here(p.id))); };

// ---------- options ----------
const Opt = ({ on, set, off, label, children }) => <label class="check opt"><input type="checkbox" checked={on} disabled={off} onChange={e => set(e.currentTarget.checked)} /><span>{label}<small>{children}</small></span></label>;
/** Everything that can be decided about a table. The same list opens with a new table and later in Settings. */
export function Options({ s, set, solo, host = true, runs = true, idle }) {
  return <><div class="field"><span class="lab">When something breaks a rule</span><Seg label="Rule reminders" value={s.guide || 'guide'} onChange={v => runs && set('guide', v)} options={[['guide', 'Remind me'], ['strict', 'Do not allow it'], ['off', 'Stay quiet']]} /><small>For example when somebody adds a card out of turn, or something the Palette bans.</small></div>
    {solo ? <><label class="range"><span>Turns in each Focus: {s.soloTurns || 3}</span><input type="range" min="1" max="6" value={s.soloTurns || 3} onChange={e => set('soloTurns', +e.currentTarget.value)} /></label><label class="range"><span>Legacies you can keep: {s.legacyCap || 3}</span><input type="range" min="1" max="6" value={s.legacyCap || 3} onChange={e => set('legacyCap', +e.currentTarget.value)} /></label></> : <>
      <Opt on={!!s.oracle} off={!runs} set={v => set('oracle', v)} label="Show the Oracle (dice and ideas) at this table">For when nothing comes to mind. The book plays without it.</Opt>
      <Opt on={s.extendTwo !== false} off={!runs} set={v => set('extendTwo', v)} label="Longer rounds when only two people play">Otherwise the second player hardly gets a turn.</Opt>
      <Opt on={s.palEdit !== false} off={!host} set={v => set('palEdit', v)} label="The Palette can change during play">The book closes it after the setup.{!host && <> The host decides.</>}</Opt></>}
    {!solo && <Opt on={s.rest !== false} off={!runs} set={v => set('rest', v)} label="A short break after each round">Everybody can give hearts and stars to the cards they liked.</Opt>}
    <Opt on={!!s.skip} off={!host} set={v => set('skip', v)} label="Turns can be skipped">The book wants everybody to add something, however small.{!host && <> The host decides.</>}</Opt>
    {idle && <label class="range"><span>A session ends by itself after {s.idleMin || 60} quiet minutes</span><input type="range" min="15" max="240" step="15" value={s.idleMin || 60} onChange={e => set('idleMin', +e.currentTarget.value)} /></label>}</>;
}

// ---------- lobby ----------
export function Lobby() {
  const { store } = useT(), g = store.game, st = M.seats(g), here = useHere(), lead = useLead(), url = inviteUrl(g.invite), host = g.players?.[g.hostUid];
  const begin = async () => { if (st.length < 2 && !(await ask({ title: 'Set up the game alone?', lines: ['Nobody else has taken a seat yet. The big picture and the Palette are decided together, so it is worth waiting for the others.'], yes: 'Start anyway', no: 'Wait for them' }))) return; store.commit({ phase: 'setup', setupStep: 0, setup: null }); };
  return <div class="curtain"><Box tag="section" kind="pop" class="panel lobby" aria-label="Lobby">
    <div class="lobbyhead"><Orn /><h2>{M.nameOf(g) || 'A new history'}</h2><Orn r /></div>
    <ul class="gather">{st.map(p => <li key={p.id} class={here(p.id) ? '' : 'far'}><Avatar p={p} size={52} on={here(p.id)} /><b>{p.name}</b><small>{!here(p.id) ? 'Away' : Object.values(store.peers).some(v => v.pid === p.id && v.act?.k === 'learn') ? 'In the tutorial' : p.id === g.hostUid ? 'Host' : 'Here'}</small></li>)}{st.length < 5 && <li class="free"><span class="ring"><UserPlus /></span><b>Free seat</b><small>{st.length < 3 ? 'Best with three or four' : 'Five at most'}</small></li>}</ul>
    <Field label="Invite link"><div class="row tight"><input readOnly value={url} onFocus={e => e.currentTarget.select()} /><button class="btn" onClick={() => copy(url)}><Copy />Copy</button></div></Field>
    {lead ? <><button class="btn primary large" onClick={begin}><ListChecks />Set up the game</button><p class="hint mid">Best when everybody is here. You decide the rest together.</p></> : <p class="hint mid">{!store.pid ? 'Take a seat to play along.' : !store.canPlay ? 'The setup begins with the next session.' : <><Who p={host} /> starts the setup when everybody is here<Dots /></>}</p>}
  </Box></div>;
}

// ---------- setup ----------
export function PaletteAdd({ done, after }) {
  const { store } = useT(), [side, setSide] = useState('yes');
  return <div class="paladd"><Seg small label="Column" value={side} onChange={setSide} options={[['yes', 'Yes'], ['no', 'No']]} /><AddLine placeholder={side === 'yes' ? 'Allow' : 'Ban'} onAdd={t => store.commit({ ['palette/' + M.rid()]: { side, text: t, pid: store.pid, at: Date.now() }, ...after?.() })} />{done && <><small class="hint">Only change this mid-game if the whole table agrees.</small><button class="btn mini" onClick={done}>Done</button></>}</div>;
}
/** A big picture out of a few questions. */
function Guide({ use, back }) {
  const [id, setId] = useState(null), [a, setA] = useState(['', '', '']), x = GUIDES.find(y => y.id === id)?.[lang], line = x && cap(fillIn(x.s, a)), full = x && x.q.every((_, i) => a[i].trim());
  if (!x) return <div class="guide"><div class="ideas">{GUIDES.map(y => <button key={y.id} onClick={() => { setId(y.id); setA(['', '', '']); }}>{y[lang].t}</button>)}</div><button class="link" onClick={back}>Write it yourself</button></div>;
  return <div class="guide"><p class="serif line">{line}</p>{x.q.map(([q, ...o], i) => { const put = v => setA(a.map((z, k) => (k === i ? v : z))); return <Field key={i} label={q}><Text value={a[i]} maxLength={70} onInput={put} /><div class="sugg">{o.map(t => <button type="button" key={t} class={a[i] === t ? 'on' : ''} onClick={e => { e.preventDefault(); put(t); }}>{t}</button>)}</div></Field>; })}
    <div class="row"><button class="btn" onClick={() => setId(null)}>Another idea</button><button class="btn primary" disabled={!full} onClick={() => use(line)}>Use this sentence</button></div></div>;
}
/** Who is content with what the table wrote. A change asks everybody again. */
function Agree({ ready }) {
  const { store } = useT(), g = store.game, st = M.seats(g), ok = g.setup?.ok || {}, me = store.pid; if (st.length < 2) return null;
  return <div class="agree"><div class="passes">{st.map(p => <span key={p.id} class={ok[p.id] ? 'in' : ''}><Avatar p={p} size={26} />{p.name}{ok[p.id] ? <Check /> : <Dots />}</span>)}</div><button class={'btn' + (ok[me] ? ' yes' : '')} aria-pressed={!!ok[me]} disabled={!ready} onClick={() => store.commit({ ['setup/ok/' + me]: ok[me] ? null : true })}><Check />{ok[me] ? 'You agreed' : 'I agree'}</button></div>;
}
export function Setup() {
  const t = useT(), { store } = t, g = store.game, me = store.pid, step = g.setupStep || 0, st = M.seats(g), solo = M.isSolo(g), here = useHere(), lead = useLead(), [seeds, setSeeds] = useState(null), [guide, setGuide] = useState(false), [fold, setFold] = useState(false);
  const names = ['Big picture', 'Bookends', 'Palette', 'First pass'], again = { 'setup/ok': null }, go = (n, x) => store.commit({ setupStep: n, ...again, ...(step === 3 && n < 3 ? { 'setup/pass': null, 'setup/at': null } : {}), ...x }), s = g.periods.start, e = g.periods.end;
  const all = st.every(p => g.setup?.ok?.[p.id] || !here(p.id)), next = lead || all, blur = { onPointerDown: () => document.activeElement?.blur() }, boss = st.find(p => p.id === g.hostUid && here(p.id)) || st.find(p => g.managers?.[p.id] && here(p.id));
  const wait = <p class="hint waitfor"><Who p={boss} /> goes on when everybody is ready<Dots /></p>;
  const lens = st.some(p => p.id === g.setup?.lens) ? g.setup.lens : st[0]?.id, pick = id => store.commit({ 'setup/lens': id });
  const start = async () => { const wait = st.filter(p => !g.firstPass?.[p.id]); if (wait.length && !(await ask({ title: 'Start without the full first pass?', lines: [`${wait.map(w => (w.id === me ? 'You' : w.name)).join(', ')} did not add a card yet.`], yes: 'Start anyway' }))) return; store.commit({ phase: 'play', setup: null, turn: { round: 1, lens, step: 'focus', i: 0 } }); };
  const bk = (k, p, l) => <div class={'bk ' + p.tone}><h4>{l}</h4><Field label="On the card"><LiveText live value={p.title} act={{ k: 'edit', id: k }} save={v => store.commit({ [`periods/${k}/title`]: v, ...again })} placeholder={k === 'start' ? 'How does the history begin?' : 'How does it end?'} /></Field><Field label="What happens"><LiveText live area rows={2} value={p.desc} act={{ k: 'edit', id: k }} save={v => store.commit({ [`periods/${k}/desc`]: v, ...again })} /></Field><TonePick value={p.tone} oracle={solo} mood={g.settings?.mood} onChange={v => store.commit({ [`periods/${k}/tone`]: v, ...again })} /><LiveText live class="whyin" value={p.why} maxLength={240} aria-label="Why this tone" placeholder={p.tone === 'dark' ? 'Why is it Dark? (optional)' : 'Why is it Light? (optional)'} save={v => store.commit({ [`periods/${k}/why`]: v || null })} /></div>;
  if (fold && step === 3) return <button class="panel setup folded" onClick={() => setFold(false)}>Setup: {names[step]}<span class="btn mini">Open</span></button>;
  // the Palette goes around the table
  const turn = M.paletteTurn(g), out = g.setup?.pass || {}, pass = id => store.commit(M.palettePatch(store.game, id, true)), pal = k => <Chips cls={k} items={M.vals(g.palette).filter(p => p.side === k).sort((a, b) => a.at - b.at).map(p => ({ id: p.id, label: p.text, icon: !solo && <Avatar p={g.players?.[p.pid]} size={17} /> }))} onRemove={id => { if (lead || g.palette[id]?.pid === me) store.commit({ ['palette/' + id]: null }); }} />;
  const closePal = async () => { const left = st.filter(p => !out[p.id]); if (!solo && st.length > 1 && left.length && !(await ask({ title: 'Close the Palette already?', lines: [`${left.map(p => p.name).join(', ')} may still have something to add.`], yes: 'Close it', no: 'Go on' }))) return; go(3); };
  const body = !store.canPlay ? <p class="hint">{me ? 'Setup goes on with the next session.' : 'The table is setting up.'}</p>
    : step === 0 ? <>{!guide && <p>Sum up the whole history in one sentence. Think big, and leave the details for later.{!solo && ' Decide this one together.'}</p>}
      {guide ? <Guide back={() => setGuide(false)} use={x => { store.commit({ bigPicture: x, ...again }); setGuide(false); }} /> : <><LiveText live area rows={2} class="serif bigin" value={g.bigPicture} aria-label="Big picture" placeholder="An ancient empire rises and falls" save={v => store.commit({ bigPicture: v, ...again })} />
        <div class="sugg">{seeds?.map(x => <button key={x} onClick={() => store.commit({ bigPicture: x, ...again })}>{x}</button>)}</div>
        <div class="row helpers"><button class="btn" onClick={() => setGuide(true)}><ListChecks />Find it with questions</button><button class="btn" onClick={() => setSeeds(M.SEEDS.slice().sort(() => Math.random() - 0.5).slice(0, 3))}><Dices />{seeds ? 'Other ideas' : 'Give me ideas'}</button></div>
        <Agree ready={!!g.bigPicture} /></>}
      {!guide && <footer>{next ? <button class="btn primary" {...blur} disabled={!g.bigPicture} onClick={() => go(1)}>Next: Bookends</button> : wait}</footer>}</>
    : step === 1 ? <><p>Describe the first and the last Period. Everything you play happens between them. Their tones do not have to match.</p><div class="two">{bk('start', s, 'Start')}{bk('end', e, 'End')}</div><Agree ready={!!s.title && !!e.title} />
      <footer>{lead && <button class="btn" onClick={() => go(0)}>Back</button>}{next ? <button class="btn primary" {...blur} disabled={!s.title || !e.title} onClick={() => go(2)}>Next: Palette</button> : wait}</footer></>
    : step === 2 ? <><p>Put something in Yes when others would not expect it. Put something in No when they would, and you do not want it. {solo ? 'Use it to set your own limits.' : 'Talk it over: everybody should be happy with the list. This is the last thing you decide as a group.'}</p>
      {!solo && <div class="passes round">{st.map(p => <span key={p.id} class={out[p.id] ? 'in' : turn === p.id ? 'cur' : ''}><Avatar p={p} size={28} ring={turn === p.id} />{p.name}{out[p.id] && <small>passed</small>}</span>)}</div>}
      <div class="two pal"><div><h5 class="yes">Yes, allowed</h5>{pal('yes')}</div><div><h5 class="no">No, banned</h5>{pal('no')}</div></div>
      {solo ? <PaletteAdd /> : turn === me ? <div class="myturn"><b>Your turn: add one thing, or pass.</b><PaletteAdd key={M.vals(g.palette).length} after={() => M.palettePatch(store.game, me)} /><button class="btn" onClick={() => pass(me)}>Pass, I have nothing to add</button></div>
        : <div class="myturn other"><span>{turn ? <><Who p={g.players?.[turn]} /> {here(turn) ? <>is thinking<Dots /></> : 'is not here right now.'}</> : 'Everybody has passed.'}</span>{turn && lead && !here(turn) && <button class="btn mini" onClick={() => pass(turn)}>Go on without them</button>}{out[me] && turn && <button class="link" onClick={() => store.commit({ ['setup/pass/' + me]: null })}>I have one more idea</button>}</div>}
      {!solo && <p class="hint">It goes around until everybody has passed.</p>}
      {lead && <footer><button class="btn" onClick={() => go(1)}>Back</button><button class="btn primary" onClick={closePal}>Palette is done</button></footer>}</>
    : <><p>{solo ? 'Add one Period or Event, or start right away.' : 'Group decisions are over. Everyone adds one Period or one Event, in any order, without help from the others.'}</p>
      <div class="passes">{st.map(p => <span key={p.id} class={g.firstPass?.[p.id] ? 'in' : ''}><Avatar p={p} size={26} />{p.name}{g.firstPass?.[p.id] ? <Check /> : <Dots />}</span>)}</div>
      <div class="row"><button class="btn" onClick={() => openForm(t, 'period')}><Plus />Period</button><button class="btn" onClick={() => openForm(t, 'event')}><Plus />Event</button></div>
      {!solo && <div class="field lensf"><span class="lab">First Lens</span><div class="lensrow">{st.map(p => <button key={p.id} class={lens === p.id ? 'on' : ''} aria-pressed={lens === p.id} disabled={!lead && p.id !== me} onClick={() => pick(p.id)}><Avatar p={p} size={24} />{p.name}{lens === p.id && <Crown />}</button>)}{lead && st.length > 1 && <button class="die" title="Let the die decide" aria-label="Let the die decide" onClick={() => pick(st[M.d(st.length) - 1].id)}><Dices /></button>}</div><small>The first Lens chooses the first Focus. If someone is teaching the game, they go first.</small></div>}
      <footer>{lead && <button class="btn" onClick={() => go(2)}>Back</button>}{lead ? <button class="btn primary" onClick={start}>Start playing</button> : wait}</footer></>;
  const box = <Box key={step} tag="section" kind="pop" class={'panel setup' + (step < 3 ? ' full' : '')} aria-label="Setup"><header><ol class="steps">{names.map((n, i) => <li key={n} class={i === step ? 'on' : i < step ? 'done' : ''}><button disabled={i > step || !lead} aria-label={n} onClick={() => i !== step && go(i)}><span>{n}</span></button></li>)}</ol>{step === 3 && <button class="icon ghost" aria-label="Fold setup" title="Fold" onClick={() => setFold(true)}><ChevronLeft style={{ transform: 'rotate(-90deg)' }} /></button>}</header>{body}</Box>;
  return step < 3 ? <div class="curtain">{box}</div> : box;
}
