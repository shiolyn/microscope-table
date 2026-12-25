import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Clapperboard, X, Maximize2, Hourglass, Send, MessageSquare, Hand, Dices, Check, Lock, Trash2, Swords, Bold, Italic, Pencil, UserPlus, ArrowRightLeft, Info, MessageCircle, Footprints, Cloud, Eye, Plus } from 'lucide-preact';
import { Box } from './motion.jsx';
import * as M from './model.js';
import { useT, Field, Text, LiveText, Chips, Avatar, Who, Tone, TonePick, Seg, Dots, toast, ask, AddLine, Sure, Soft, Why, WhyField } from './core.jsx';
import { Picker, Linked, linked, openEntry } from './rich.jsx';
import { openForm, passes, CardTools } from './forms.jsx';
import { RateRow } from './together.jsx';

const rich = (s, codex) => { // **bold** and *italic*, nothing else
  const out = []; let i = 0, m; const re = /\*\*(.+?)\*\*|\*(.+?)\*/g; while ((m = re.exec(s))) { out.push(linked(s.slice(i, m.index), codex), m[1] ? <b>{linked(m[1], codex)}</b> : <em>{linked(m[2], codex)}</em>); i = m.index + m[0].length; } out.push(linked(s.slice(i), codex)); return out;
};
export const useScene = () => { const { store, ui } = useT(), g = store.game; const live = M.activeScene(g); if (live && (!ui.s.stageId || ui.s.stageId === live.id)) return live; const c = ui.s.stageId && M.cardOf(g, ui.s.stageId); return c?.type === 'scene' ? c : live; };

// ---------- Push: hidden ballots ----------
/** `start` opens the form right away, `done` is called when it is put away. */
export function Push({ sc, start = false, done }) {
  const { store } = useT(), g = store.game, p = g.push, me = store.pid, [alt, setAlt] = useState(''), [old, setOld] = useState(''), [who, setWho] = useState(''), [vote, setVote] = useState({}), [open, setO] = useState(start), setOpen = v => { setO(v); if (!v) done?.(); };
  const stage = M.pushStage(g, p), solo = M.isSolo(g), st = M.seats(g), others = st.filter(s => s.id !== me);
  useEffect(() => { setVote({}); }, [p?.id]);
  const allIn = p && st.every(s => p.voted?.[s.id]);
  useEffect(() => { // the first device to notice opens the ballots; everyone else just sees the result
    if (!p || p.votes || !(p.revealed || (stage === 'vote' && allIn)) || store.kind !== 'cloud') return;
    let off = false; (async () => { try { if (!p.revealed) await store.commit({ 'push/revealed': true }, { undo: false }); const v = await store.readVotes(p.id); if (!off && Object.keys(v).length) await store.commit({ 'push/votes': v }, { undo: false }); } catch { /* another device will do it */ } })(); return () => { off = true; };
  }, [p?.id, p?.revealed, allIn, stage]);
  if (solo) return <TwoFates sc={sc} />;
  if (sc.status !== 'playing') return null;
  const Head = <h4 class="sect"><Swords />Push: creative conflict</h4>;
  if (!p) return <section class="push">{Head}{!open ? <><p class="hint">Someone described the world and you like another idea better? Offer it and let the table vote.</p><button class="btn full" onClick={() => setOpen(true)}><Hand />Push</button></> : <>
    <Field label="Your alternative" hint="One short sentence. No discussion."><Text area rows={2} value={alt} autofocus onInput={setAlt} /></Field>
    <Field label="It replaces" hint="Leave this empty to start with a Push of your own."><Text value={old} onInput={setOld} placeholder="What was just said" /></Field>
    {old.trim() && <Field label="Said by"><select value={who} onChange={e => setWho(e.currentTarget.value)}><option value="">Choose</option>{others.map(o => <option value={o.id} key={o.id}>{o.name}</option>)}</select></Field>}
    <div class="row"><button class="btn" onClick={() => setOpen(false)}>Cancel</button><button class="btn primary" disabled={!alt.trim() || (old.trim() && !who)} onClick={() => { const t0 = Date.now(); store.commit({ push: { id: M.rid(), scene: sc.id, by: me, at: t0, props: { [me]: { t: alt.trim(), at: t0 }, ...(old.trim() ? { [who]: { t: old.trim(), at: t0 - 1, orig: true } } : {}) } } }); setAlt(''); setOld(''); setWho(''); setOpen(false); }}>Offer it</button></div></>}
  </section>;
  const props = M.sorted(p.props, 'at'), cancel = <button class="btn" onClick={async () => { if (await ask({ title: 'Call off this Push?', lines: ['The Scene goes on as it was described.'], yes: 'Call it off', no: 'Keep it' })) store.commit({ push: null }); }}>Call off</button>;
  const list = kids => <ol class="props">{props.map(x => <li key={x.id}><div><Who p={g.players[x.id]} />{x.orig && <small> as first described</small>}<p>{x.t}</p></div>{kids?.(x)}</li>)}</ol>;
  if (stage === 'proposals') { const wait = st.filter(s => !p.props?.[s.id] && !p.pass?.[s.id]), mine = wait.some(s => s.id === me);
    return <section class="push">{Head}{list()}{mine ? <><Field label="Offer another idea"><Text area rows={2} value={alt} onInput={setAlt} /></Field><div class="row"><button class="btn" onClick={() => store.commit({ ['push/pass/' + me]: true })}>No other idea</button><button class="btn primary" disabled={!alt.trim()} onClick={() => { store.commit({ ['push/props/' + me]: { t: alt.trim(), at: Date.now() } }); setAlt(''); }}>Offer it</button></div></> : <p class="hint">Waiting for {wait.map(w => w.name).join(', ')}<Dots /></p>}<div class="row">{cancel}<button class="btn" onClick={() => store.commit({ 'push/votingOpen': true })}>Go to the vote</button></div></section>; }
  const settle = (win, sum, how) => { const x = p.props[win]; const line = { at: Date.now(), kind: 'push', t: M.raw(`Push settled: ${x.t}`), name: null, by: win }; store.commit({ push: null, [`scenes/${sc.id}/log/${M.rid()}`]: { ...line, how } }); };
  const finish = win => <><p class="hint"><Who p={g.players[win]} /> decides how it plays out.</p><div class="row"><button class="btn" disabled={me !== win && !!store.peers && Object.values(store.peers).some(v => v.pid === win)} onClick={() => settle(win, null, 'narrate')}>Narrate it</button><button class="btn" disabled={me !== win && Object.values(store.peers).some(v => v.pid === win)} onClick={() => settle(win, null, 'play')}>Play it out</button></div></>;
  if (stage === 'uncontested') return <section class="push">{Head}{list()}<p class="hint">Nobody offered anything else, so it happens. No vote needed.</p>{finish(props[0].id)}</section>;
  if (stage === 'vote') {
    const n = st.filter(s => p.voted?.[s.id]).length, done = p.voted?.[me], used = Object.keys(vote).length;
    const cast = async v => { try { await store.castVote(p.id, v); if (!(await store.commit({ ['push/voted/' + me]: true }, { undo: false }))) throw 0; } catch { toast('Your vote did not go through. Try again.'); } };
    return <section class="push">{Head}<p class="note"><Lock />Votes stay hidden until everyone has voted, then open together.</p>
      {done ? list() : list(x => <div class="fingers" role="group" aria-label={`Fingers for ${g.players[x.id].name}`}>{[1, 2, 3, 4, 5].map(k => <button key={k} class={vote[x.id] === k ? 'on' : ''} aria-pressed={vote[x.id] === k} disabled={!vote[x.id] && used >= 2} onClick={() => setVote(v => { const o = { ...v }; if (o[x.id] === k) delete o[x.id]; else o[x.id] = k; return o; })}>{k}</button>)}</div>)}
      {!done && <><button class="btn full" onClick={() => cast({})}><Hand />Solidarity: I like them all</button><button class="btn primary full" disabled={!used} onClick={() => cast(vote)}><Lock />Lock in my vote</button><small class="hint">Up to two ideas, one hand each. You may vote for your own.</small></>}
      <div class="voters">{st.map(s => <span key={s.id} class={p.voted?.[s.id] ? 'in' : ''}><Avatar p={s} size={24} />{p.voted?.[s.id] ? <Check /> : <Dots />}</span>)}<b>{n} of {st.length} voted</b></div>
      <div class="row">{cancel}{n > 0 && n < st.length && done && <button class="btn" onClick={async () => { if (await ask({ title: 'Open the votes now?', lines: [`${st.filter(s => !p.voted?.[s.id]).map(s => s.name).join(', ')} did not vote yet. Use this when someone lost their connection.`], yes: 'Open the votes' })) store.commit({ 'push/revealed': true }, { undo: false }); }}>Open without the rest</button>}</div>
    </section>;
  }
  const r = M.tally(g, p, sc);
  return <section class="push">{Head}<ol class="props result">{props.slice().sort((a, b) => r.sum[b.id] - r.sum[a.id]).map(x => <li key={x.id} class={x.id === r.winner ? 'win' : ''}><div><Who p={g.players[x.id]} /><p>{x.t}</p><small>{st.map(s => { const b = p.votes[s.id]; const k = b?.v?.[x.id]; return k ? `${s.name} ${k}` : null; }).filter(Boolean).join(', ') || 'No fingers'}</small></div><b class="sum">{r.sum[x.id]}</b></li>)}</ol>
    {st.some(s => p.votes[s.id]?.rock) && <small class="hint">Solidarity: {st.filter(s => p.votes[s.id]?.rock).map(s => s.name).join(', ')}</small>}
    {r.tie && <p class="hint">A tie goes to whoever chose a character first in this Scene.</p>}{finish(r.winner)}</section>;
}
function TwoFates({ sc }) {
  const { store } = useT(), [a, sa] = useState(''), [b, sb] = useState(''), [odds, so] = useState(5), [res, sr] = useState(null);
  if (!M.isLiveScene(sc)) return null;
  const roll = () => { const n = M.d(10), w = n <= odds ? a : b; sr({ n, w }); store.commit({ [`scenes/${sc.id}/log/${M.rid()}`]: { at: Date.now(), kind: 'push', t: M.raw(`Fate decides: ${w.trim()}`), by: store.pid } }); };
  return <section class="push"><h4 class="sect"><Dices />Two fates</h4><p class="hint">Solo version of the Push. Write two ways this could go and let the die choose.</p>
    <Field label={`First, on 1 to ${odds}`}><Text value={a} onInput={sa} /></Field><Field label={`Second, on ${odds + 1} to 10`}><Text value={b} onInput={sb} /></Field>
    <label class="range"><span>Odds</span><input type="range" min="1" max="9" value={odds} onInput={e => so(+e.currentTarget.value)} /></label>
    <button class="btn full" disabled={!a.trim() || !b.trim()} onClick={roll}><Dices />Roll d10</button>{res && <p class="note"><Check />Rolled {res.n}. {res.w}</p>}</section>;
}

// ---------- Ending ----------
export function EndScene({ sc }) {
  const { store, ui } = useT(), g = store.game, me = store.pid, solo = M.isSolo(g), [ans, setAns] = useState(''), lean = M.toneLean(g, sc), [own, setOwn] = useState(''), [why, setWhy] = useState('');
  if (sc.status !== 'playing') return null;
  const tone = solo ? own : lean.tone, st = M.seats(g), evt = g.events[sc.event];
  const end = (moot) => { const id = sc.id; store.commit({ [`scenes/${id}/status`]: moot ? 'moot' : 'done', [`scenes/${id}/answer`]: moot ? null : ans.trim(), [`scenes/${id}/tone`]: tone || lean.tone, [`scenes/${id}/why`]: why.trim() || null, activeScene: null, push: null }); ui.set({ level: 'chronicle', stageId: null, sel: id, focusOn: { id, n: Date.now() } }); toast(moot ? 'Scene ended without an answer.' : 'Scene added to the history.', ['Undo', () => store.undo()]); };
  return <section class="endscene"><h4 class="sect"><Check />End the Scene and judge the tone</h4>
    <Field label="Answer to the Question"><Text area rows={2} value={ans} onInput={setAns} placeholder="The Scene ends as soon as the table knows" /></Field>
    {solo ? <TonePick value={own} onChange={setOwn} oracle mood={g.settings?.mood} /> : <><div class="leans">{['light', 'dark'].map(k => <button key={k} class={'lean ' + k + (sc.lean?.[me] === k ? ' on' : '')} aria-pressed={sc.lean?.[me] === k} onClick={() => store.commit({ [`scenes/${sc.id}/lean/${me}`]: sc.lean?.[me] === k ? null : k })}><Tone t={k} />{k === 'light' ? 'Light' : 'Dark'}<span>{st.filter(s => sc.lean?.[s.id] === k).map(s => <Avatar key={s.id} p={s} size={20} />)}</span></button>)}</div>
      <small class="hint">{lean.why === 'majority' ? `The table leans ${lean.tone === 'light' ? 'Light' : 'Dark'}.` : `${lean.why === 'tie' ? 'It is a tie' : 'Nobody has leaned yet'}, so it becomes the opposite of the Event: ${lean.tone === 'light' ? 'Light' : 'Dark'}.`}</small></>}
    <WhyField tone={tone} value={why} onInput={setWhy} />
    <button class="btn primary full" disabled={!ans.trim() || (solo && !own)} onClick={() => end(false)}>Conclude Scene</button>
    <button class="btn full quiet" onClick={async () => { if (await ask({ title: 'Call the Scene moot?', lines: ['It ends without an answer. The card stays in the history.'], yes: 'Call it moot' })) end(true); }}>Call it moot</button></section>;
}

// ---------- Cast and thoughts ----------
const ROLE = { main: 'Main', secondary: 'Secondary', time: 'Time' };
function CastForm({ sc, role = 'main', done }) {
  const { store } = useT(), g = store.game, me = store.pid, [f, set] = useState({ name: '', desc: '', time: false, back: false });
  const taken = M.vals(sc.chars).map(c => M.fold(c.name)), need = M.vals(sc.required).filter(r => !taken.some(t => t.includes(M.fold(r.t)) || M.fold(r.t).includes(t))), known = M.vals(g.codex).filter(e => e.cat === 'characters'), used = Object.fromEntries(known.filter(k => taken.includes(M.fold(k.name)) || M.vals(sc.banned).some(b => M.fold(b.t) === M.fold(k.name))).map(k => [k.id, true]));
  const order = M.sceneOrder(g, sc.maker), left = order.filter(p => !M.mainChar(sc, p.id)), must = role === 'main' && need.length >= left.length && need.length > 0;
  useEffect(() => { store.setAct(f.name ? { k: 'cast' } : null); return () => store.setAct(null); }, [!!f.name]);
  const go = async () => {
    const name = f.name.trim(), w = [], next = M.sceneWaiting(g, sc);
    if (M.vals(sc.banned).some(b => M.mentions(name + ' ' + f.desc, b.t))) w.push('This character is banned from the Scene.');
    if (must && !need.some(n => M.mentions(name, n.t) || M.mentions(n.t, name))) w.push(`Someone still has to play: ${need.map(n => n.t).join(', ')}.`);
    if (role === 'main' && !M.isSolo(g) && sc.status === 'cast' && next && next.id !== me) w.push(`${next.name} chooses before you.`);
    M.bannedHits(g, name + ' ' + f.desc).forEach(b => w.push(`"${b}" is in the No column of the Palette.`));
    if (!(await passes(g, w))) return;
    const e = known.find(k => M.fold(k.name) === M.fold(name)), isTime = role === 'main' && f.time, cid = isTime ? null : e?.id || M.rid(), id = M.rid(), p = {};
    if (cid && !e) p['codex/' + cid] = { cat: 'characters', group: M.groupsOf(g, 'characters').find(x => x.name === M.raw(role === 'main' ? 'Main' : 'Side'))?.name || null, name, desc: f.desc.trim(), by: me, at: Date.now() };
    p[`scenes/${sc.id}/chars/${id}`] = { name, desc: f.desc.trim(), pid: me, role: isTime ? 'time' : role, back: f.back || null, codex: cid, at: Date.now() };
    if (role === 'main' && sc.status === 'cast' && left.length <= 1) p[`scenes/${sc.id}/status`] = 'thoughts';
    store.commit(p); set({ name: '', desc: '', time: false, back: false }); done?.();
  };
  return <div class="castform">
    {role === 'main' && need.length > 0 && <div class="field"><span class="lab">Still required</span><div class="sugg">{need.map(n => <button key={n.id} onClick={() => set({ ...f, name: n.t, time: false })}>{n.t}</button>)}</div></div>}
    <div class="field"><span class="lab">{f.time ? 'What force is it?' : role === 'main' ? 'Who do you play?' : 'Name'}</span><Picker cats={f.time ? ['factions'] : ['characters']} exclude={used} value={f.name} onValue={v => set(o => ({ ...o, name: v }))} onPick={e => set(o => ({ ...o, name: e.name, desc: o.desc || e.role || '' }))} max={60} placeholder={f.time ? 'The angry mob at the gate' : 'Choose a character or type a new one'} /></div>
    <Field label="A few words about them"><Text value={f.desc} onInput={v => set({ ...f, desc: v })} placeholder="The king's oldest friend" /></Field>
    {role === 'main' && !M.isSolo(g) && <div class="row"><label class="check"><input type="checkbox" checked={f.time} disabled={M.vals(sc.chars).some(c => c.role === 'time')} onChange={e => set({ ...f, time: e.currentTarget.checked })} />Play Time, a force that hurries things along</label><label class="check"><input type="checkbox" checked={f.back} onChange={e => set({ ...f, back: e.currentTarget.checked })} />Stay in the background</label></div>}
    <div class="row end">{done && <button class="btn" onClick={done}>Cancel</button>}<button class="btn primary" disabled={!f.name.trim()} onClick={go}>{role === 'main' ? 'Play this character' : 'Bring them in'}</button></div>
  </div>;
}
/** The picture of a character, or their first letter in the player's colour. */
function Face({ c, size = 26 }) {
  const { store } = useT(), g = store.game, ent = c && ((c.codex && g.codex?.[c.codex]) || M.vals(g.codex).find(e => e.cat === 'characters' && M.fold(e.name) === M.fold(c.name))), p = g.players?.[c?.pid];
  return ent?.cover ? <img class="face" src={ent.cover} alt="" style={{ width: size, height: size, '--c': p?.color }} /> : c?.role === 'time' ? <span class="face time" style={{ width: size, height: size }}><Hourglass /></span> : <Avatar p={{ name: c?.name || p?.name, color: p?.color }} size={size} />;
}
const charOf = (sc, l) => M.vals(sc.chars).find(c => l.name && c.name === l.name && c.pid === l.by) || M.vals(sc.chars).find(c => l.name && c.name === l.name);
function CharCard({ c, sc }) {
  const { store } = useT(), g = store.game, me = store.pid, p = g.players?.[c.pid], mine = c.pid === me, [th, setTh] = useState(''), wait = M.sceneWaiting(g, sc);
  const canThink = mine && !c.thought && c.role !== 'secondary' && ['thoughts', 'playing'].includes(sc.status), base = `scenes/${sc.id}/chars/${c.id}`;
  const say = async () => { const w = sc.status === 'thoughts' && wait && wait.id !== me ? [`${wait.name} reveals a thought before you.`] : []; if (!(await passes(g, w))) return; const left = M.vals(sc.chars).filter(x => x.role !== 'secondary' && !x.thought && x.id !== c.id); store.commit({ [base + '/thought']: th.trim(), ...(sc.status === 'thoughts' && !left.length ? { [`scenes/${sc.id}/status`]: 'playing' } : {}) }); };
  const solo = M.isSolo(g);
  return <article class={'char panel ' + c.role}><header><Face c={c} size={46} /><div><h4><Linked t={c.name} /></h4>{!solo && <span class={'role ' + c.role}>{ROLE[c.role]}{c.back ? ', in the background' : ''}</span>}{!solo && <span class="by in"><i class="pb">Played by</i><Avatar p={p} size={18} /><Who p={p} /></span>}</div>
    {c.role === 'secondary' && mine && !solo && sc.status === 'playing' && <label class="icon ghost handoff" title="Hand over to another player"><ArrowRightLeft /><select aria-label={'Hand over ' + c.name} value="" onChange={e => e.currentTarget.value && store.commit({ [base + '/pid']: e.currentTarget.value })}><option value="">Hand over to</option>{M.seats(g).filter(s => s.id !== me).map(s => <option value={s.id} key={s.id}>{s.name}</option>)}</select></label>}</header>
    {c.desc && <Soft class="cdesc"><p>{c.desc}</p></Soft>}
    {c.thought ? <div class="thought"><b><Cloud />Revealed thought</b><Soft><p>{c.thought}</p></Soft></div> : canThink && !solo ? <div class="thought edit"><Text area rows={2} value={th} aria-label="Reveal a thought" placeholder={c.role === 'time' ? 'Why should things hurry up?' : 'One thing on their mind. Hint, but do not answer the Question.'} onInput={setTh} onFocus={() => store.setAct({ k: 'thought' })} onBlur={() => store.setAct(null)} /><button class="btn mini" disabled={!th.trim()} onClick={say}>Reveal</button></div> : null}
  </article>;
}

// ---------- Log ----------
const HOW = { say: ['Says', 'What do they say?', MessageCircle], do: ['Does', 'What do they do?', Footprints], think: ['Thinks', 'What do they think? The table hears it, the characters do not.', Cloud], see: ['Sees', 'What do they notice, and how do they react?', Eye] };
const ACT = { do: 'Action', think: 'Thought', see: 'Sees' };
function Edit({ t, save, close }) {
  const [v, set] = useState(t), el = useRef(); useLayoutEffect(() => { const e = el.current.querySelector('textarea'); e.focus(); e.selectionStart = e.value.length; }, []);
  const ok = () => { if (v.trim()) { v.trim() !== t && save(v.trim()); close(); } };
  return <span class="inedit" ref={el}><Text area rows={1} value={v} aria-label="Edit" onInput={set} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ok(); } if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } }} /><button class="btn mini primary" disabled={!v.trim()} onClick={ok}>Save</button><button class="btn mini" onClick={close}>Cancel</button></span>;
}
/** Kept in English in the game, because everybody at the table may read it in their own language. */
const fate = s => s.replace(/^Push settled: /, () => 'Push settled: ').replace(/^Fate decides: /, () => 'Fate decides: ');
function Line({ l, sc }) {
  const { store } = useT(), g = store.game, solo = M.isSolo(g), [ed, setEd] = useState(false), p = g.players?.[l.by], base = `scenes/${sc.id}/log/${l.id}`, mine = store.canPlay && (l.by === store.pid || store.runs), txt = <Linked t={l.t} />;
  const face = <Face c={charOf(sc, l) || { name: l.name || p?.name, pid: l.by }} size={26} />;
  if (l.kind === 'push') return <p class="ll fate" data-l={l.id}><Swords /><span><Linked t={fate(l.t)} /></span></p>;
  const act = ACT[l.kind], char = l.name && l.name !== p?.name ? l.name : null, first = char && M.fold(char).split(/\s+/).pop();
  const tools = mine && !ed && <span class="ltools"><button class="icon ghost" aria-label="Edit line" title="Edit" onClick={() => setEd(true)}><Pencil /></button><Sure label="Delete line" onYes={() => store.commit({ [base]: null })}><X /></Sure></span>;
  const body = ed ? <Edit t={l.t} save={t => store.commit({ [base + '/t']: t })} close={() => setEd(false)} /> : null;
  if (!act) return <div class="ll say" data-l={l.id}>{(l.name || !solo) && face}{l.name && <span class="tag" style={{ '--c': p?.color }}>{l.name}{!solo && char && <small> ({p?.name})</small>}</span>}{body || <span class="lt">{txt}</span>}{tools}</div>;
  return <div class={'ll act ' + l.kind} data-l={l.id}><span class="tag">{act}{solo ? char && ` - ${char}` : ` - ${p?.name || 'Someone'}`}</span>{body || <span class="lt">[{!solo && char && !M.fold(l.t).includes(first) && <b>{char}: </b>}{txt}]</span>}{tools}</div>;
}
function NoteLine({ x, sc }) {
  const { store } = useT(), g = store.game, [ed, setEd] = useState(false), base = `scenes/${sc.id}/notes/${x.id}`;
  return <div class="nl" data-l={x.id} style={{ '--c': g.players?.[x.by]?.color }}>{ed ? <Edit t={x.t} save={t => store.commit({ [base + '/t']: t })} close={() => setEd(false)} /> : <><span>{rich(x.t, g.codex)}</span>{store.canPlay && <span class="ltools"><button class="icon ghost" aria-label="Edit note" title="Edit" onClick={() => setEd(true)}><Pencil /></button><Sure label="Delete note" onYes={() => store.commit({ [base]: null })}><X /></Sure></span>}</>}</div>;
}
function Log({ sc, stage }) {
  const { store } = useT(), g = store.game, me = store.pid, solo = M.isSolo(g), [tab, setTab] = useState('log'), [t, setT] = useState(''), [how, setHow] = useState('say'), mine = M.vals(sc.chars).filter(c => c.pid === me), [as, setAs] = useState(''), box = useRef(), nb = useRef(), wb = useRef();
  const log = M.sorted(sc.log, 'at'), notes = M.sorted(sc.notes, 'at'), live = sc.status === 'playing', ch = mine.find(c => c.id === as) || mine[0], [n, setN] = useState(''), [late, setLate] = useState(false), [adding, setAdding] = useState(null), may = live || (store.runs || M.vals(sc.chars).some(c => c.pid === me)), write = live || late;
  useEffect(() => { if (!box.current) return; const n = log.length + notes.length; if (!live && n <= seen.current) { seen.current = n; return; } seen.current = n; box.current.scrollTop = 1e6; const st = live && log.length && box.current.closest('.stage-main'); if (st) st.scrollTop = 1e6; }, [log.length, notes.length, tab]); // the newest line stays in sight, also on a low screen
  const { ui } = useT(), aim = stage && ui.s.lineOn;
  useEffect(() => { if (!aim) return; setTab(aim.note ? 'notes' : 'log'); end.current = false; const t = setTimeout(() => { const e = box.current?.querySelector(`[data-l="${aim.id}"]`); if (!e) return; e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 2200); }, 60); return () => clearTimeout(t); }, [aim?.n]);
  const end = useRef(live), seen = useRef(live ? -1 : log.length + notes.length); // whoever reads the newest line keeps reading it when the box changes size
  useEffect(() => { const e = box.current; if (!e) return; const o = new ResizeObserver(() => { if (end.current) e.scrollTop = 1e6; }); o.observe(e); return () => o.disconnect(); }, []);
  const send = async () => { if (!t.trim()) return; const w = M.bannedHits(g, t).map(b => `"${b}" is in the No column of the Palette.`); if (!(await passes(g, w))) return; store.commit({ [`scenes/${sc.id}/log/${M.rid()}`]: { at: Date.now(), kind: how, t: t.trim(), by: me, name: ch?.name || (solo ? null : store.me.name) } }); setT(''); store.setAct(null); };
  const wrap = c => { const e = nb.current, a = e.selectionStart, b = e.selectionEnd; setN(n.slice(0, a) + c + n.slice(a, b) + c + n.slice(b)); e.focus(); };
  const addN = () => { if (n.trim()) { store.commit({ [`scenes/${sc.id}/notes/${M.rid()}`]: { at: Date.now(), t: n.trim(), by: me } }); setN(''); } };
  return <>{stage && adding && live && <CastForm sc={sc} role={adding} done={() => setAdding(null)} />}<section class="log"><header><h4>Scene log</h4>{stage && live && store.canPlay && !adding && <button class="link addchar" onClick={() => setAdding(!solo && !M.mainChar(sc, me) ? 'main' : 'secondary')}><UserPlus />{solo ? 'Add a character' : M.mainChar(sc, me) ? 'Bring in a secondary character' : 'Join with a character'}</button>}{stage && store.canPlay && tab === 'log' && !write && may && <button class="link addchar" onClick={() => setLate(true)}><Plus />Add a missing line</button>}<span class="grow" /><Seg small label="Log or notes" value={tab} onChange={setTab} options={[['log', 'Dialogue'], ['notes', `Notes${notes.length ? ` (${notes.length})` : ''}`]]} /></header>
    <div class="logbox" ref={box} onScroll={e => { const b = e.currentTarget; end.current = b.scrollTop + b.clientHeight > b.scrollHeight - 30; }}>
      {tab === 'log' ? (log.length ? log.map(l => <Line l={l} sc={sc} key={l.id} />)
        : <p class="empty">{live ? (solo ? 'Write the Scene line by line, or tell it as a journal.' : 'Playing out loud? Leave this empty, or jot down the key moments.') : sc.text || 'Nothing was written down.'}</p>)
        : notes.length ? notes.map(x => <NoteLine x={x} sc={sc} key={x.id} />) : <p class="empty">Shared notes. Everyone at the table can add, edit and remove them.</p>}
    </div>
    {store.canPlay && (tab === 'log' ? write ? <div class="compose talk"><div class="hwrow"><div class="hows" role="radiogroup" aria-label="What kind of line">{Object.entries(HOW).map(([k, [l, , I]]) => <button key={k} role="radio" aria-checked={how === k} class={'how ' + k + (how === k ? ' on' : '')} onClick={() => { setHow(k); wb.current?.querySelector('textarea')?.focus(); }}><I />{l}</button>)}</div>
        {mine.length > 1 && <Soft row class="whos">{mine.map(c => <button key={c.id} role="radio" aria-checked={c.id === ch?.id} class={c.id === ch?.id ? 'on' : ''} title={c.name} onClick={() => setAs(c.id)}><Face c={c} size={20} /><span>{c.name}</span></button>)}</Soft>}</div>
        <div class="wline" ref={wb}><Text area rows={1} value={t} placeholder={(ch && !solo && mine.length < 2 ? ch.name + ': ' : '') + HOW[how][1]} aria-label="Line" onInput={v => { setT(v); store.setAct(v ? { k: 'line' } : null); }} onBlur={() => store.act?.k === 'line' && store.setAct(null)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} /><button class="btn primary" disabled={!t.trim()} onClick={send} aria-label="Send"><Send /><span>Send</span></button></div></div> : may && !stage && <div class="compose"><button class="btn mini" onClick={() => setLate(true)}><Plus />Add a missing line</button></div>
      : <div class="compose"><button class="icon ghost" aria-label="Bold" onClick={() => wrap('**')}><Bold /></button><button class="icon ghost" aria-label="Italic" onClick={() => wrap('*')}><Italic /></button><input ref={nb} value={n} placeholder="Add a note" aria-label="Add a note" onInput={e => setN(e.currentTarget.value)} onKeyDown={e => e.key === 'Enter' && addN()} /><button class="btn" disabled={!n.trim()} onClick={addN}>Add</button></div>)}
  </section></>;
}

export function sceneStatus(g, sc, me) {
  const w = M.sceneWaiting(g, sc);
  if (sc.status === 'cast') return !w ? 'Choosing characters' : w.id === me ? 'You choose a character' : `${w.name} chooses a character`;
  if (sc.status === 'thoughts') return !w ? 'Revealing thoughts' : w.id === me ? 'You reveal a thought' : `${w.name} reveals a thought`;
  return 'Play until the Question is answered';
}
function Facts({ sc }) {
  const { store } = useT(), live = M.isLiveScene(sc) && store.canPlay, [add, setAdd] = useState(false), f = M.vals(sc.facts);
  return <div class="facts"><h5>Established facts{live && !add && <button class="link" onClick={() => setAdd(true)}>Add a fact</button>}</h5><Soft>{f.length ? <ol>{f.map(x => <li key={x.id}><Linked t={x.t} /></li>)}</ol> : <p class="hint">None listed.</p>}{live && add && <AddLine autofocus placeholder="A fact everyone already knows" onAdd={t => { store.commit({ [`scenes/${sc.id}/facts/${M.rid(5)}`]: { t } }); setAdd(false); }} />}</Soft></div>;
}
export const ReqBan = ({ sc }) => { const row = (l, cls, o) => M.has(o) && <span class="rb"><span class="lab">{l}</span><Chips cls={cls} items={M.vals(o).map(x => ({ id: x.id, label: x.t }))} /></span>; return M.has(sc.required) || M.has(sc.banned) ? <div class="reqban">{row('Required', 'req', sc.required)}{row('Banned', 'no', sc.banned)}</div> : null; };

/** Whose turn it is to choose a character or to reveal a thought. */
function OrderLine({ sc, small }) {
  const { store } = useT(), g = store.game, me = store.pid; if (!M.isLiveScene(sc) || !store.canPlay || M.isSolo(g) || sc.status === 'playing') return null;
  return <div class="orderline"><Info /><span>{sceneStatus(g, sc, me)}. Order: {M.sceneOrder(g, sc.maker).map((p, i) => <span key={p.id} class={M.sceneWaiting(g, sc)?.id === p.id ? 'now' : ''}>{i ? ', ' : ''}{p.name}</span>)}.{!small && ' Scenes go around the other way, so whoever went just before gets the first say.'}</span><button class="link" onClick={() => store.commit({ [`scenes/${sc.id}/status`]: sc.status === 'cast' ? 'thoughts' : 'playing' })}>Skip ahead</button></div>;
}
/** Choosing a character when it is your turn, and bringing in more of them later. */
function Join({ sc }) {
  const { store } = useT(), g = store.game, me = store.pid, solo = M.isSolo(g), [sec, setSec] = useState(false), [early, setEarly] = useState(null), mine = M.mainChar(sc, me), first = M.sceneWaiting(g, sc);
  if (!store.canPlay) return null;
  if (sc.status === 'cast' && !mine) return first?.id === me || early === sc.id ? <CastForm sc={sc} /> : <p class="hint waitline">Think about who you want to play. {first?.name} chooses now. <button class="link" onClick={() => setEarly(sc.id)}>Choose now anyway</button></p>;
  if (sc.status !== 'playing') return null;
  return sec ? <CastForm sc={sc} role={!solo && !mine ? 'main' : 'secondary'} done={() => setSec(false)} /> : <button class="link addchar" onClick={() => setSec(true)}><UserPlus />{solo ? 'Add a character' : mine ? 'Bring in a secondary character' : 'Join with a character'}</button>;
}
export function Stage() {
  const t = useT(), { store, ui } = t, g = store.game, sc = useScene(), me = store.pid, solo = M.isSolo(g);
  const leave = () => ui.set({ level: 'chronicle', stageId: null });
  useEffect(() => { const k = e => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.scrim:not(.bye)')) leave(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  if (!sc) return <Box kind="stage" class="stage"><div class="panel stage-main empty-stage"><Clapperboard /><h2 class="serif">Nothing is on stage</h2><p>Start a Scene to zoom all the way in, or double-click any Scene card to read it here.</p><div class="row"><button class="btn" onClick={leave}>Back to the Chronicle</button>{store.canPlay && <button class="btn primary" onClick={() => openForm(t, 'scene')}>New Scene</button>}</div></div></Box>;
  const ev = g.events[sc.event], pe = g.periods[ev?.period], chars = M.vals(sc.chars).sort((a, b) => (a.role === 'secondary') - (b.role === 'secondary') || a.at - b.at), live = M.isLiveScene(sc);
  return <Box kind="stage" class={'stage' + (live && !solo ? ' tall' : '')}><div class="stage-main">
    <header class="panel stage-head"><nav class="crumb" aria-label="Where this Scene is"><span>{pe?.title}</span><i>›</i><button class="link" onClick={() => ui.set({ level: 'chronicle', stageId: null, sel: sc.event, focusOn: { id: sc.event, n: Date.now() } })}>{ev?.title}</button><i>›</i><span>{live ? 'Active Scene' : 'Scene'}</span></nav><ReqBan sc={sc} /><button class="icon ghost" aria-label="Close the Stage" onClick={leave}><X /></button>
      <Soft tag="h2" class="serif q">{sc.question}</Soft>
      <div class="setrow"><div><h5>Setting</h5><Soft><p class="pre">{sc.setting ? <Linked t={sc.setting} /> : 'Not described.'}</p></Soft></div><Facts sc={sc} /></div>
      {!live && <div class="answer"><Tone t={sc.tone} /><div><h5>Answer</h5><Soft><p class="serif">{sc.answer || 'The table let this one go unanswered.'}</p></Soft><Why c={sc} /></div></div>}</header>
    {live && !store.canPlay && <p class="note"><Info />This Scene waits until the next session.</p>}<OrderLine sc={sc} />
    {chars.length > 0 && <Soft row class={'chars' + (chars.length > 4 ? ' many' : '')}>{chars.map(c => <CharCard key={c.id} c={c} sc={sc} />)}</Soft>}
    {sc.status === 'cast' && <Join sc={sc} />}
    {sc.kind === 'dictated' && sc.text && <div class="panel told"><h5>What happens</h5><Soft><p class="pre"><Linked t={sc.text} /></p></Soft></div>}
    {(sc.status === 'playing' || M.has(sc.log) || M.has(sc.notes)) && <Log sc={sc} stage />}
    </div>
    {live && store.canPlay && <aside class="stage-side">{sc.status === 'playing' ? <><div class="panel sidebox"><Push sc={sc} /></div><div class="panel sidebox"><EndScene sc={sc} /></div></> : <div class="panel sidebox"><h4 class="sect"><Info />Before you play</h4><p class="hint">Push and the ending open once everyone has a character and a thought.</p><button class="btn full quiet" onClick={async () => { if (await ask({ title: 'Take this Scene back?', lines: ['It is removed as if it was never started.'], yes: 'Take it back', danger: true })) { store.commit({ ['scenes/' + sc.id]: null, activeScene: null, push: null, ...(g.turn?.made?.[sc.id] ? { ['turn/made/' + sc.id]: null } : {}) }); leave(); } }}>Take the Scene back</button></div>}</aside>}
  </Box>;
}

/** One character in the small panel: who, played by whom, and what is on their mind. */
function MiniChar({ c, sc }) {
  const { store } = useT(), g = store.game, me = store.pid, p = g.players?.[c.pid], solo = M.isSolo(g), [th, setTh] = useState(''), wait = M.sceneWaiting(g, sc), can = store.canPlay && c.pid === me && !c.thought && c.role !== 'secondary' && ['thoughts', 'playing'].includes(sc.status) && !solo;
  const say = async () => { if (sc.status === 'thoughts' && wait && wait.id !== me && !(await passes(g, [`${wait.name} reveals a thought before you.`]))) return; const left = M.vals(sc.chars).filter(x => x.role !== 'secondary' && !x.thought && x.id !== c.id); store.commit({ [`scenes/${sc.id}/chars/${c.id}/thought`]: th.trim(), ...(sc.status === 'thoughts' && !left.length ? { [`scenes/${sc.id}/status`]: 'playing' } : {}) }); };
  return <li class={'mchar ' + c.role}><Face c={c} size={30} /><div><p><b><Linked t={c.name} /></b>{!solo && <span class="pl" style={{ '--c': p?.color }}>{p?.name}</span>}{c.role !== 'main' && !solo && <small>{ROLE[c.role]}</small>}</p>{c.desc && <p class="d">{c.desc}</p>}{c.thought && <p class="t"><Cloud />{c.thought}</p>}
    {can && <div class="mthink"><Text area rows={1} value={th} aria-label="Reveal a thought" placeholder="One thing on their mind" onInput={setTh} onFocus={() => store.setAct({ k: 'thought' })} onBlur={() => store.setAct(null)} /><button class="btn mini" disabled={!th.trim()} onClick={say}>Reveal</button></div>}</div></li>;
}
/** The Scene next to the canvas: everything needed to follow it, and to play it without opening the Stage. */
export function ScenePanel({ id }) {
  const { store, ui } = useT(), g = store.game, c = id ? M.cardOf(g, id) : M.activeScene(g), sc = c?.type === 'scene' ? c : null, [mode, setMode] = useState(null); useEffect(() => setMode(null), [sc?.id, sc?.status, g.push?.id]);
  if (!sc) return null; const live = M.isLiveScene(sc), solo = M.isSolo(g), ents = M.entriesOn(g, sc), f = M.vals(sc.facts), playing = sc.status === 'playing', push = playing && store.canPlay && (!solo && g.push ? 'push' : mode), chars = M.vals(sc.chars).sort((a, b) => (a.role === 'secondary') - (b.role === 'secondary') || a.at - b.at);
  return <Box tag="section" kind="dock" class={'panel dock scenep' + (live ? ' live at-scene' : '') + (playing ? ' play' : '')} style={live ? { '--live': 'var(--glow)' } : null} aria-label={live ? 'Scene in play' : 'Scene'}>
    <header class="phead"><span class="kind">{live ? <Clapperboard /> : <Tone t={sc.tone} />}{live ? (sc.kind === 'dictated' ? 'Scene in play' : 'Active played Scene') : sc.kind === 'dictated' ? 'Scene, dictated' : 'Scene'}</span>{id && <button class="icon ghost" aria-label="Close" onClick={() => ui.set({ sel: null })}><X /></button>}</header>
    <div class="pbody"><div class="sinfo"><button class="btn full expand" onClick={() => ui.set({ level: 'stage', view: 'canvas', stageId: sc.id, sel: null })}><Maximize2 />Expand to Stage</button>
      <button class="link quiet evl" onClick={() => ui.set({ sel: sc.event, focusOn: { id: sc.event, n: Date.now() } })}>Event: {g.events[sc.event]?.title}</button><h3 class="serif big">{sc.question}</h3>
      {sc.setting && <><h4>Setting</h4><p class="pre"><Linked t={sc.setting} /></p></>}{f.length > 0 && <><h4>Established facts</h4><ol class="mfacts">{f.map(x => <li key={x.id}><Linked t={x.t} /></li>)}</ol></>}<ReqBan sc={sc} />
      {sc.text && <><h4>What happens</h4><p class="pre"><Linked t={sc.text} /></p></>}
      {!live && <><h4>Answer</h4><p class="serif ansl">{sc.answer ? <Linked t={sc.answer} /> : 'The table let this one go unanswered.'}</p><Why c={sc} /></>}
      <OrderLine sc={sc} small />{chars.length > 0 && <ul class="mchars">{chars.map(x => <MiniChar key={x.id} c={x} sc={sc} />)}</ul>}<Join sc={sc} />
      {live && !store.canPlay && <p class="note"><Info />This Scene waits until the next session.</p>}</div>
      {push === 'push' ? <Push key={g.push?.id || 'new'} sc={sc} start={!g.push} done={() => setMode(null)} /> : push === 'end' ? <><EndScene sc={sc} /><button class="btn full quiet" onClick={() => setMode(null)}>Not yet</button></> : (playing || M.has(sc.log) || M.has(sc.notes)) && <Log sc={sc} />}
      {id && ents.length > 0 && <><h4>In the codex</h4><Chips items={ents.map(e => ({ id: e.id, label: e.name, onClick: () => openEntry(ui, e.id) }))} /></>}{id && sc.link && <><h4>Link to the Focus</h4><p>{sc.link}</p></>}
      {id && !live && <RateRow c={sc} />}{id && !live && <p class="meta">{sc.by && g.players?.[sc.by] && <>Added by <Who p={g.players[sc.by]} /></>}{sc.focus && g.focuses?.[sc.focus] ? <> under the Focus "{g.focuses[sc.focus].text}"</> : null}{sc.legacy && g.legacies?.[sc.legacy] ? <> for the Legacy "{g.legacies[sc.legacy].text}"</> : null}</p>}
      {playing && store.canPlay && !push && <div class="mplay"><button class="btn" onClick={() => setMode('push')}>{solo ? <Dices /> : <Swords />}{solo ? 'Two fates' : 'Push'}</button><button class="btn" onClick={() => setMode('end')}><Check />End the Scene</button></div>}</div>
    {id && !live && <CardTools id={sc.id} />}</Box>;
}
