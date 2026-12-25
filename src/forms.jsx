import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, BookOpen, Dices, Link2, Pencil, Plus, Trash2, Clapperboard, X, ArrowUp, ArrowDown, Info, Maximize2, Minimize2 } from 'lucide-preact';
import { SpawnLink } from './spawn.jsx';
import { Box } from './motion.jsx';
import * as M from './model.js';
import { loc } from './i18n.js';
import { useT, Field, Text, TonePick, Chips, AddLine, Tone, Seg, Who, ask, toast, KIND, plural, CatIcon, WhyField, Why } from './core.jsx';
import { Picker, Pic, Linked, openEntry } from './rich.jsx';
import { RateRow } from './together.jsx';

const drafts = {}; // unsent text stays on this device
export const clearDrafts = () => { for (const k in drafts) delete drafts[k]; };
export function useDraft(key, init) {
  const [v, set] = useState(() => drafts[key] || init());
  useEffect(() => { set(drafts[key] || init()); }, [key]);
  return [v, p => set(o => (drafts[key] = { ...o, ...p })), () => { delete drafts[key]; }];
}
/** Rule reminders: guide = ask, strict = block, off = let through. */
export async function passes(g, w) {
  const mode = g.settings?.guide || 'guide';
  if (!w.length || mode === 'off') return true;
  if (mode === 'strict') { await ask({ title: 'Not by the rules', lines: w, no: 'Got it' }); return false; }
  return ask({ title: 'Check the rules first', lines: w, yes: 'Add it anyway', no: 'Go back' });
}
const madePatch = (g, me, id) => {
  if (g.phase === 'setup') return { ['firstPass/' + me]: true };
  if (M.actorId(g) === me && ['make', 'explore'].includes(g.turn.step)) return { ['turn/made/' + id]: { n: M.madeList(g).length + 1 } };
  return {};
};
const curFocus = g => (g.phase === 'play' && g.turn.step !== 'explore' ? g.turn.focus || null : null);

export function openForm(t, kind, at = {}) {
  const { store, ui } = t, g = store.game; if (!store.pid) return toast('Take a seat first to add cards.'); if (!store.allowed({ periods: 1 })) return;
  const sel = at.exact ? null : M.cardOf(g, ui.s.sel);
  const o = { ...at };
  if (kind === 'event' && !o.period) { const p = sel?.type === 'period' ? sel.id : sel?.type === 'event' ? sel.period : sel?.type === 'scene' ? g.events[sel.event].period : null; o.period = p || M.periodsOf(g)[0].id; }
  if (kind === 'event' && o.after === undefined) o.after = sel?.type === 'event' ? sel.id : M.eventsOf(g, o.period).at(-1)?.id || null;
  if (kind === 'scene' && !o.event) { const e = sel?.type === 'event' ? sel.id : sel?.type === 'scene' ? sel.event : M.vals(g.events)[0]?.id; if (!e) return toast('A Scene sits inside an Event. Add an Event first.'); o.event = e; }
  if (kind === 'scene' && o.after === undefined) o.after = sel?.type === 'scene' && sel.event === o.event ? sel.id : M.scenesOf(g, o.event).at(-1)?.id || null;
  if (kind === 'period' && o.after === undefined) { const ps = M.periodsOf(g), i = sel?.type === 'period' ? ps.findIndex(p => p.id === sel.id) : -1; o.after = i >= 0 && i < ps.length - 1 ? sel.id : ps.at(-2).id; }
  if (o.links) { const k = `new-${kind}-${g.createdAt}`; const e = M.vals(g.codex).filter(x => o.links[x.id]); drafts[k] = { ...(drafts[k] || { tone: '', title: '', desc: '', link: '' }), links: o.links, ...(kind === 'scene' ? {} : { desc: drafts[k]?.desc || '' }) }; toast(`${e.map(x => x.name).join(', ')} will be linked to this ${KIND[kind]}.`); }
  ui.set({ panel: { form: kind, ...o }, wide: false, sel: null, view: ui.s.view === 'codex' ? 'canvas' : ui.s.view, level: ui.s.level === 'stage' ? 'chronicle' : ui.s.level === 'eras' && kind !== 'period' ? 'chronicle' : ui.s.level });
}

const PH = { characters: 'Choose a character or type a new one', locations: 'Choose a place or type a new one', artifacts: 'Choose a thing or type a new one', factions: 'Choose a group or type a new one', lore: 'Choose a record or type a new one' };
/** Pages that belong to a card, one kind at a time. A new name becomes a page only when the card is added: `fresh` holds it until then. */
function PageLinks({ f, set, wide }) {
  const { store } = useT(), g = store.game, links = f.links || {}, fresh = f.fresh || {}, [cat, setCat] = useState(null), M0 = Object.keys(M.CATS);
  const chosen = [...M.vals(g.codex).filter(e => links[e.id]), ...M.vals(fresh)].sort((a, b) => M0.indexOf(a.cat) - M0.indexOf(b.cat));
  const put = (id, on, page) => { const l = { ...links }, n = { ...fresh }; if (on) { l[id] = true; if (page) n[id] = page; } else { delete l[id]; delete n[id]; } set({ links: l, fresh: n }); };
  const picker = cat && <Picker key={cat} autofocus cats={[cat]} exclude={links} onPick={e => put(e.id, true)} onNew={name => { if (!M.vals(fresh).some(x => x.cat === cat && M.fold(x.name) === M.fold(name))) put(M.rid(), true, { cat, name }); }} placeholder={PH[cat]} />, hint = <small>{M.has(fresh) ? 'New names get their page when you add the card.' : 'Optional. Names you write on the card are linked on their own.'}</small>;
  if (wide) return <div class="wlinks">{M0.map(k => { const l = chosen.filter(e => e.cat === k); return <section key={k}><button type="button" class="wcat" aria-expanded={cat === k} onClick={() => setCat(cat === k ? null : k)}><CatIcon c={k} />{M.CATS[k]}{l.length > 0 && <i>{l.length}</i>}<Plus class={cat === k ? 'turned' : ''} /></button>{cat === k && picker}{l.map(e => <div class="wpage" key={e.id}>{fresh[e.id] ? <span class="nopic"><CatIcon c={k} /></span> : <Pic e={e} size={30} />}<span>{e.name}</span><button type="button" class="icon ghost" aria-label={'Remove ' + e.name} onClick={() => put(e.id, false)}><X /></button></div>)}</section>; })}{hint}</div>;
  return <div class="field pagesf"><span class="lab">Who and what is in it?</span>
    <div class="catrow">{M0.map(k => { const n = chosen.filter(e => e.cat === k).length; return <button type="button" key={k} class={'catb' + (cat === k ? ' on' : '')} aria-expanded={cat === k} onClick={() => setCat(cat === k ? null : k)}><CatIcon c={k} />{M.CATS[k]}{n > 0 && <i>{n}</i>}</button>; })}</div>
    {picker}
    <Chips items={chosen.map(e => ({ id: e.id, label: e.name, icon: <CatIcon c={e.cat} />, cls: fresh[e.id] ? 'fresh' : '' }))} onRemove={id => put(id, false)} />
    {hint}
  </div>;
}
/** The new pages of a card, ready to be saved together with it. */
const freshPages = (f, me) => Object.fromEntries(M.vals(f.fresh).filter(x => f.links?.[x.id]).map(({ id, cat, name }) => ['codex/' + id, { cat, name, by: me, at: Date.now() }]));
/** Which Legacy a card belongs to. Never a must. */
function LegacyPick({ f, set, lead }) {
  const { store } = useT(), g = store.game, l = M.sorted(g.legacies, 'at').filter(x => !x.gone || x.id === f.legacy); if (!l.length) return null;
  return <div class={'field' + (lead ? ' leadf' : '')}><span class="lab">{lead ? 'Which Legacy do you explore?' : 'Does it belong to a Legacy?'}</span><div class="sugg legsugg">{l.map(x => <button type="button" key={x.id} class={f.legacy === x.id ? 'on' : ''} aria-pressed={f.legacy === x.id} onClick={() => set({ legacy: f.legacy === x.id ? null : x.id })}><i class="dia" />{x.text}</button>)}</div><small>Optional. The Compass then shows this card with its Legacy.</small></div>;
}
function Placement({ kind, f, set }) {
  const { store } = useT(), g = store.game, ps = M.periodsOf(g);
  const short = s => { s = s || 'Untitled'; return s.length > 44 ? s.slice(0, 42) + '…' : s; };
  if (kind === 'period') return <Field label="When"><select value={f.after} onChange={e => set({ after: e.currentTarget.value })}>{ps.slice(0, -1).map((p, i) => <option value={p.id} key={p.id}>Between "{short(p.title)}" and "{short(ps[i + 1].title)}"</option>)}</select></Field>;
  const sibs = kind === 'event' ? M.eventsOf(g, f.period) : M.scenesOf(g, f.event);
  return <div class="two">
    <Field label={kind === 'event' ? 'In Period' : 'In Event'}><select value={kind === 'event' ? f.period : f.event} onChange={e => { const v = e.currentTarget.value; set(kind === 'event' ? { period: v, after: M.eventsOf(g, v).at(-1)?.id || null } : { event: v, after: M.scenesOf(g, v).at(-1)?.id || null }); }}>
      {kind === 'event' ? ps.map(p => <option value={p.id} key={p.id}>{short(p.title)}</option>) : ps.map(p => { const ev = M.eventsOf(g, p.id); return ev.length ? <optgroup label={short(p.title)} key={p.id}>{ev.map(e => <option value={e.id} key={e.id}>{short(e.title)}</option>)}</optgroup> : null; })}
    </select></Field>
    <Field label="Order"><select value={f.after || ''} onChange={e => set({ after: e.currentTarget.value || null })}><option value="">First</option>{sibs.map(s => <option value={s.id} key={s.id}>After "{short(s.title || s.question)}"</option>)}</select></Field>
  </div>;
}
function FormHead({ title, onClose }) { const { ui } = useT(); return <header class="phead"><h2>{title}</h2><span class="grow" />{ui.s.panel?.form !== 'focus' && ui.s.panel?.form !== 'legacy' && <button class="icon ghost only-wide" aria-label="Write on a wide page" title="Write on a wide page" onClick={() => ui.set({ wide: true })}><Maximize2 /></button>}<button class="icon ghost" aria-label="Close" onClick={onClose}><X /></button></header>; }
/** The cards around the new one, in the order of the history. It can be dragged to its place, or put there with a click. */
function Neighbours({ kind, f, pos, set }) {
  const { store } = useT(), g = store.game, list = kind === 'period' ? M.periodsOf(g) : kind === 'event' ? M.eventsOf(g, pos.period) : M.scenesOf(g, pos.event), box = useRef(), drag = useRef(false), keys = useRef(false), go = useRef(), i = pos.after ? list.findIndex(x => x.id === pos.after) + 1 : 0, lo = kind === 'period' ? 1 : 0, hi = kind === 'period' ? list.length - 1 : list.length, move = n => { n = Math.max(lo, Math.min(hi, n)); if (n !== i) set({ after: n ? list[n - 1].id : null }); };
  useLayoutEffect(() => { const e = box.current?.querySelector('.me'); if (!e || drag.current) return; box.current.scrollTop = e.offsetTop - box.current.offsetTop - (box.current.clientHeight - e.offsetHeight) / 2; if (keys.current) e.focus({ preventScroll: true }); keys.current = false; }, [i, pos.period, pos.event]);
  const over = e => { const cs = [...box.current.querySelectorAll('.nb')]; const n = cs.filter(c => { const b = c.getBoundingClientRect(); return b.top + b.height / 2 < e.clientY; }).length; move(n); const b = box.current.getBoundingClientRect(); if (e.clientY < b.top + 30) box.current.scrollTop -= 14; if (e.clientY > b.bottom - 30) box.current.scrollTop += 14; };
  go.current = over; // the card changes its place in the page while it is dragged, so the whole page listens
  const grab = e => { if (e.button) return; e.preventDefault(); drag.current = true; const mv = x => go.current(x), up = () => { drag.current = false; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); };
  const title = f.title || f.question, gap = n => n !== i && n >= lo && n <= hi && <button type="button" class="gap" aria-label="Put it here" title="Put it here" onClick={() => move(n)}><Plus /></button>;
  const me = <div class={'me ' + (f.tone || 'open')} key="me" tabIndex={0} role="group" aria-label="Your card. Move it with the arrow keys." onPointerDown={grab} onKeyDown={e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); keys.current = true; move(i + (e.key === 'ArrowUp' ? -1 : 1)); } }}><small lang="en">{KIND[kind]}</small><b class={title ? '' : 'none'}>{title || 'Your card'}</b>{(f.desc || f.setting) && <p>{f.desc || f.setting}</p>}</div>;
  return <div class="nbs" ref={box}>{list.map((c, n) => [n === i && me, gap(n), <div class={'nb ' + (c.tone || 'open')} key={c.id}><small lang="en">{KIND[kind]}</small>{c.title || c.question || 'Untitled'}</div>])}{i === list.length && me}{gap(list.length)}</div>;
}
/** One form in two shapes: the narrow panel at the side, or a wide page with everything in sight. */
function Shell({ title, label, onClose, top, place, body, links, left, hint, foot }) {
  const { ui } = useT(), wide = ui.s.wide && innerWidth > 900;
  if (!wide) return <Box key="dock" tag="section" kind="dock" class="panel dock form" aria-label={label || title}><FormHead title={title} onClose={onClose} /><div class="pbody">{hint}{top}{place}{body}{links}</div><footer class="pfoot">{foot}</footer></Box>;
  return <Box key="wide" kind="scrim" class="scrim"><section class={'modal wf' + (left ? '' : ' two2')} role="dialog" aria-modal="true" aria-label={label || title} onKeyDown={e => { if (e.key === 'Escape' && !e.defaultPrevented) { e.stopPropagation(); ui.set({ wide: false }); } }}><header><h2>{title}</h2><span class="grow" /><button class="icon ghost" aria-label="Back to the small panel" title="Back to the small panel" onClick={() => ui.set({ wide: false })}><Minimize2 /></button><button class="icon ghost" aria-label="Close" onClick={onClose}><X /></button></header>
    <div class="wfb">{left && <aside class="wl">{left}</aside>}<div class="wm">{top}{body}</div><aside class="ws">{place && <div class={left ? 'wnar' : ''}>{place}</div>}{links}</aside></div><footer>{hint}<span class="grow" />{foot}</footer></section></Box>;
}
const Secret = ({ wide }) => { const { store } = useT(); return store.kind === 'cloud' ? <p class={wide ? 'hint' : 'note'}><Info />The table sees that you are writing and where, but not a single word until you add it.</p> : null; };

export function CardForm({ kind, at }) {
  const t = useT(), { store, ui } = t, g = store.game, me = store.pid;
  const [f, set, drop] = useDraft(`new-${kind}-${g.createdAt}`, () => ({ title: '', desc: '', tone: '', link: '', links: null }));
  const [pos, setPos] = useState(at); useEffect(() => setPos(at), [at]);
  const place = p => setPos(o => ({ ...o, ...p }));
  useEffect(() => { store.setAct({ k: 'write', kind, period: pos.period || null, after: pos.after || null }); return () => store.setAct(null); }, [kind, pos.period, pos.after]);
  const close = () => ui.set({ panel: null });
  const add = async () => {
    const w = M.warnings(store.game, me, kind, { parent: pos.period, text: M.cardText(f) });
    if (!(await passes(g, w))) return;
    const id = M.rid(), list = kind === 'period' ? M.periodsOf(store.game) : M.eventsOf(store.game, pos.period);
    const card = { title: f.title.trim(), desc: f.desc.trim(), tone: f.tone, why: f.why?.trim() || null, link: f.link.trim() || null, links: f.links, legacy: f.legacy || null, by: me, at: Date.now(), ord: M.ordAfter(list, pos.after), focus: curFocus(g), ...(kind === 'event' ? { period: pos.period } : {}) };
    const patch = { ...freshPages(f, me), [`${M.coll[kind]}/${id}`]: card, ...madePatch(store.game, me, id) }; if (!store.allowed(patch)) return; store.commit(patch);
    drop(); ui.set({ panel: null, sel: g.phase === 'setup' ? null : id, focusOn: { id, n: Date.now() } });
  };
  const ok = f.title.trim() && f.tone, exploring = g.phase === 'play' && g.turn.step === 'explore';
  const focus = g.focuses?.[curFocus(g)]?.text;
  const wide = ui.s.wide, inPeriod = kind === 'event' && <select aria-label="In Period" value={pos.period} onChange={e => place({ period: e.currentTarget.value, after: M.eventsOf(g, e.currentTarget.value).at(-1)?.id || null })}>{M.periodsOf(g).map(p => <option value={p.id} key={p.id}>{p.title || 'Untitled'}</option>)}</select>;
  return <Shell title={`New ${KIND[kind]}`} onClose={close} hint={<Secret wide={wide} />}
    top={exploring && <LegacyPick f={f} set={set} lead />}
    place={<Placement kind={kind} f={pos} set={place} />}
    left={<><span class="lab">Its place in the history</span>{inPeriod}<Neighbours kind={kind} f={f} pos={pos} set={place} /></>}
    body={<><Field label="On the card" hint={kind === 'event' ? 'Say how it ends, not only how it starts.' : 'A few words that sum up the whole era.'}><Text class="tt" value={f.title} maxLength={140} autofocus onInput={v => set({ title: v })} placeholder={kind === 'event' ? 'The rebels take the harbour and burn it' : 'The long peace of the river kings'} /></Field>
      <Field label="What the table should picture" hint={kind === 'event' ? 'What would we see from above?' : 'What is life like, and how is it different from the eras around it?'}><Text area rows={wide ? 8 : 3} class="ta" value={f.desc} onInput={v => set({ desc: v })} /></Field>
      <div class="field tonef"><span class="lab">Tone</span><TonePick value={f.tone} onChange={v => set({ tone: v })} oracle={g.settings?.oracle} mood={g.settings?.mood} /><WhyField tone={f.tone} value={f.why} onInput={v => set({ why: v })} /></div>
      {focus && <Field label={`Link to the Focus, "${focus}"`} hint="Optional. Fill it in if the connection is not obvious."><Text value={f.link} onInput={v => set({ link: v })} /></Field>}</>}
    links={<><PageLinks f={f} set={set} wide={wide} />{!exploring && <LegacyPick f={f} set={set} />}</>}
    foot={<><button class="btn" onClick={close}>Close, keep draft</button><button class="btn primary" disabled={!ok} title={ok ? '' : 'Add a title and a tone first'} onClick={add}>Add {KIND[kind]}</button></>} />;
}

export function SceneForm({ at }) {
  const t = useT(), { store, ui } = t, g = store.game, me = store.pid, solo = M.isSolo(g);
  const explore = g.phase === 'play' && g.turn.step === 'explore';
  const [f, set, drop] = useDraft(`new-scene-${g.createdAt}`, () => ({ how: solo || explore ? 'dictate' : 'play', question: '', setting: '', facts: {}, required: {}, banned: {}, text: '', answer: '', tone: '', links: null }));
  const [pos, setPos] = useState(at); useEffect(() => setPos(at), [at]);
  useEffect(() => { store.setAct({ k: 'write', kind: 'scene', event: pos.event, after: pos.after || null }); return () => store.setAct(null); }, [pos.event, pos.after]);
  const how = f.how || (solo ? 'dictate' : 'play'), play = how === 'play', ev = g.events[pos.event], pe = ev && g.periods[ev.period];
  const facts = M.vals(f.facts), who = ['characters', 'factions'];
  const sugg = ev ? [ev.desc || ev.title, pe?.title, ...M.scenesOf(g, pos.event).filter(s => s.answer).map(s => s.question + ' ' + s.answer)].filter(x => x && !facts.some(q => q.t === x)) : [];
  const close = () => ui.set({ panel: null });
  const vote = !solo && !play && g.phase === 'play'; // the whole table decides on the tone of a told Scene
  const add = async () => {
    const cur = store.game, w = M.warnings(cur, me, 'scene', { parent: pos.event, played: play && !solo, text: M.cardText({ question: f.question, setting: f.setting, answer: f.answer, text: f.text }) });
    if (play && M.activeScene(cur)) w.unshift('Another Scene is still being played. Starting this one puts it aside.');
    if (!(await passes(g, w))) return;
    const id = M.rid(), base = { event: pos.event, ord: M.ordAfter(M.scenesOf(cur, pos.event), pos.after), question: f.question.trim(), setting: (f.setting || '').trim(), facts: f.facts, links: f.links, legacy: f.legacy || null, by: me, maker: me, at: Date.now(), focus: curFocus(g) };
    const sc = play ? { ...base, kind: 'played', status: solo ? 'playing' : 'cast', required: f.required, banned: f.banned } : { ...base, kind: 'dictated', status: vote ? 'judge' : 'done', text: (f.text || '').trim(), answer: f.answer.trim(), ...(vote ? { lean: f.tone ? { [me]: f.tone } : null } : { tone: f.tone }), why: f.why?.trim() || null };
    if (vote && M.judged(cur)) return toast('The table still votes on another Scene.');
    if (!store.allowed({ scenes: 1 })) return; store.commit({ ...freshPages(f, me), ['scenes/' + id]: sc, ...(vote ? { poll: { kind: 'tone', scene: id, by: me } } : {}), ...(play ? { activeScene: id, push: null } : {}), ...madePatch(cur, me, id) });
    drop(); ui.set({ panel: null, sel: play ? null : id, level: play ? 'stage' : 'chronicle', view: play ? 'canvas' : ui.s.view, focusOn: { id, n: Date.now() } });
  };
  const ok = f.question?.trim() && (play || (f.answer?.trim() && (vote || f.tone)));
  const list2 = (key, label, hint) => { const cur = M.vals(f[key]), add2 = t => set({ [key]: { ...f[key], [M.rid(5)]: { t } } }), ex = {}; M.vals(g.codex).forEach(e => { if ([...cur, ...M.vals(f[key === 'banned' ? 'required' : 'banned'])].some(x => x.t === e.name)) ex[e.id] = true; }); return <div class="field"><span class="lab">{label}</span>
    <Chips cls={key === 'banned' ? 'no' : 'req'} items={cur.map(x => ({ id: x.id, label: x.t }))} onRemove={id => { const v = { ...f[key] }; delete v[id]; set({ [key]: v }); }} />
    {cur.length < 2 && <Picker cats={who} exclude={ex} onPick={e => add2(e.name)} onNew={add2} placeholder="Person or group" />}<small>{hint}</small></div>; };
  const wide = ui.s.wide, place = p => setPos(o => ({ ...o, ...p })), short = x => (x || 'Untitled').slice(0, 60);
  const inEvent = <select aria-label="In Event" value={pos.event} onChange={e => place({ event: e.currentTarget.value, after: M.scenesOf(g, e.currentTarget.value).at(-1)?.id || null })}>{M.periodsOf(g).map(p => { const l = M.eventsOf(g, p.id); return l.length ? <optgroup label={short(p.title)} key={p.id}>{l.map(e => <option value={e.id} key={e.id}>{short(e.title)}</option>)}</optgroup> : null; })}</select>;
  return <Shell title="New Scene" onClose={close} hint={<Secret wide={wide} />}
    top={<><Seg label="How to make this Scene" value={how} onChange={v => set({ how: v })} options={solo ? [['dictate', 'Dictate'], ['play', 'Journal']] : [['play', 'Play it together'], ['dictate', 'Dictate']]} />
      <p class="hint howh">{solo ? (play ? 'Opens the Stage. Write the Scene line by line as any character until the Question is answered.' : 'Tell what happens and answer your own Question right here.') : play ? 'Everyone takes a character and you find the answer together.' : 'You alone tell what happens and answer the Question.'}</p>
      {explore && <LegacyPick f={f} set={set} lead />}
      <Field label="Question" hint="Loaded and specific works best. Anything the Question states will happen."><Text area rows={wide ? 1 : 2} class="tt" value={f.question} autofocus onInput={v => set({ question: v })} placeholder="Why does the captain open the gate, even though he knows who is outside?" /></Field></>}
    place={<Placement kind="scene" f={pos} set={place} />}
    left={<><span class="lab">Its place in the history</span>{inEvent}{ev?.desc && <p class="hint evd">{ev.desc}</p>}<Neighbours kind="scene" f={{ ...f, tone: play ? '' : f.tone }} pos={pos} set={place} /></>}
    body={<><div class="pair"><Field label="Setting" hint="Where are we, and what just happened? Say if this is before or after the big moment of the Event."><Text area rows={wide ? 4 : 2} value={f.setting} onInput={v => set({ setting: v })} /></Field>
      <Field label="Established facts" hint="Things the history already settled. Nothing new here.">
        <Chips items={facts.map(x => ({ id: x.id, label: x.t }))} onRemove={id => { const v = { ...f.facts }; delete v[id]; set({ facts: v }); }} />
        {sugg.length > 0 && <div class="sugg">{sugg.slice(0, wide ? 2 : 4).map(s => <button key={s} onClick={e => { e.preventDefault(); set({ facts: { ...f.facts, [M.rid(5)]: { t: s } } }); }}><Plus />{s}</button>)}</div>}
        <AddLine placeholder="Add a fact" onAdd={x => set({ facts: { ...f.facts, [M.rid(5)]: { t: x } } })} />
      </Field></div>
      {play && !solo && <div class="pair">{list2('required', 'Required, up to 2', 'Someone must play them.')}{list2('banned', 'Banned, up to 2', 'Nobody may play them.')}</div>}
      {!play && <>
        <Field label="What happens"><Text area rows={wide ? 6 : 4} class="ta" value={f.text} onInput={v => set({ text: v })} /></Field>
        <Field label="Answer"><Text area rows={2} value={f.answer} onInput={v => set({ answer: v })} /></Field>
        <div class="field tonef"><span class="lab">Tone</span><TonePick value={f.tone} onChange={v => set({ tone: v })} oracle={g.settings?.oracle} mood={g.settings?.mood} /><WhyField tone={f.tone} value={f.why} onInput={v => set({ why: v })} />{vote && <small>Only your own vote. When you publish the Scene, everybody reads it and the table decides together.</small>}</div>
      </>}</>}
    links={<><PageLinks f={f} set={set} wide={wide} />{!explore && <LegacyPick f={f} set={set} />}</>}
    foot={<><button class="btn" onClick={close}>Close, keep draft</button><button class="btn primary" disabled={!ok} onClick={add}>{play ? (solo ? 'Open the Stage' : 'Start Scene') : vote ? 'Publish Scene' : 'Add Scene'}</button></>} />;
}

export function EditForm({ id }) {
  const { store, ui } = useT(), g = store.game, c = M.cardOf(g, id);
  const [f, setF] = useState(() => ({ ...c })); const set = p => setF(o => ({ ...o, ...p }));
  useEffect(() => { store.setAct({ k: 'edit', id }); return () => store.setAct(null); }, [id]);
  if (!c) return null;
  const close = () => ui.set({ panel: null, sel: id });
  const save = () => {
    const b = `${M.coll[c.type]}/${id}/`, p = {};
    for (const k of c.type === 'scene' ? ['question', 'setting', 'text', 'answer', 'tone', 'why', 'legacy', 'links'] : ['title', 'desc', 'tone', 'why', 'legacy', 'link', 'links']) if (JSON.stringify(f[k] ?? null) !== JSON.stringify(c[k] ?? null)) p[b + k] = typeof f[k] === 'string' ? f[k].trim() || (k === 'why' ? null : '') : f[k] ?? null;
    Object.assign(p, freshPages(f, store.pid));
    if (Object.keys(p).length) { if (!store.allowed(p)) return; store.commit(p); toast('Card saved.', ['Undo', () => store.undo()]); } close();
  };
  const wide = ui.s.wide;
  return <Shell title={`Edit ${KIND[c.type]}`} label="Edit card" onClose={close} hint={<p class="hint">For fixing wording. What the table already heard stays true.</p>}
    body={<>{c.type === 'scene' ? <>
        <Field label="Question"><Text area rows={wide ? 1 : 2} class="tt" value={f.question} autofocus onInput={v => set({ question: v })} /></Field>
        <Field label="Setting"><Text area rows={wide ? 3 : 2} value={f.setting} onInput={v => set({ setting: v })} /></Field>
        {c.kind === 'dictated' && <Field label="What happens"><Text area rows={wide ? 7 : 4} class="ta" value={f.text} onInput={v => set({ text: v })} /></Field>}
        {!M.isLiveScene(c) && <Field label="Answer"><Text area rows={2} value={f.answer} onInput={v => set({ answer: v })} /></Field>}
      </> : <>
        <Field label="On the card"><Text class="tt" value={f.title} maxLength={140} autofocus onInput={v => set({ title: v })} /></Field>
        <Field label="What the table should picture"><Text area rows={wide ? 8 : 4} class="ta" value={f.desc} onInput={v => set({ desc: v })} /></Field>
        <Field label="Link to the Focus"><Text value={f.link} onInput={v => set({ link: v })} /></Field>
      </>}
      {!M.isLiveScene(c) && <div class="field tonef"><span class="lab">Tone</span><TonePick value={f.tone} onChange={v => set({ tone: v, ...(v !== f.tone ? { why: '' } : {}) })} /><WhyField tone={f.tone} value={f.why} onInput={v => set({ why: v })} /></div>}</>}
    links={<><PageLinks f={f} set={set} wide={wide} /><LegacyPick f={f} set={set} /></>}
    foot={<><button class="btn" onClick={close}>Cancel</button><button class="btn primary" onClick={save}>Save</button></>} />;
}

export function removeCard(store, id) {
  const g = store.game, c = M.cardOf(g, id), p = { [`${M.coll[c.type]}/${id}`]: null };
  const scenes = c.type === 'period' ? M.eventsOf(g, id).flatMap(e => M.scenesOf(g, e.id)) : c.type === 'event' ? M.scenesOf(g, id) : [];
  if (c.type === 'period') M.eventsOf(g, id).forEach(e => (p['events/' + e.id] = null));
  scenes.forEach(s => (p['scenes/' + s.id] = null));
  if (g.activeScene && (g.activeScene === id || scenes.some(s => s.id === g.activeScene))) { p.activeScene = null; p.push = null; }
  if (g.turn?.made?.[id]) p['turn/made/' + id] = null;
  if (g.phase === 'setup' && c.by && g.firstPass?.[c.by]) p['firstPass/' + c.by] = null;
  store.commit(p);
}
/** Move, edit and delete, at the foot of a selected card. */
export function CardTools({ id }) {
  const t = useT(), { store, ui } = t, g = store.game, c = M.cardOf(g, id); if (!c || c.type === 'entry') return null;
  const kids = c.type === 'period' ? M.eventsOf(g, id) : c.type === 'event' ? M.scenesOf(g, id) : [];
  const sibs = c.type === 'period' ? M.periodsOf(g) : c.type === 'event' ? M.eventsOf(g, c.period) : M.scenesOf(g, c.event), i = sibs.findIndex(s => s.id === id);
  const lo = c.type === 'period' ? 1 : 0, hi = sibs.length - (c.type === 'period' ? 2 : 1), can = store.canPlay && !c.bookend && sibs.length > 1;
  const move = by => { const o = sibs.filter(s => s.id !== id), j = i + by; store.commit({ [`${M.coll[c.type]}/${id}/ord`]: M.ordAfter(o, o[j - 1]?.id || null) }); };
  const del = async () => { const n = c.type === 'period' ? kids.length : kids.length; if (await ask({ title: `Delete this ${KIND[c.type]}?`, lines: [n ? `${plural(n, c.type === 'period' ? 'Event' : 'Scene')} inside it will go too.` : 'In play nothing is ever removed from the history. Delete only to fix a mistake.'], yes: 'Delete', danger: true })) { removeCard(store, id); ui.set({ sel: null }); toast(`${KIND[c.type]} deleted.`, ['Undo', () => store.undo()]); } };
  if (!store.canPlay) return null;
  return <footer class="pfoot wrap">
      {store.canPlay && c.type === 'period' && <button class="btn" onClick={() => openForm(t, 'event', { period: id })}><Plus />Event inside</button>}
      {store.canPlay && c.type === 'event' && <button class="btn" onClick={() => openForm(t, 'scene', { event: id })}><Plus />Scene inside</button>}
      <span class="grow" />
      {can && <><button class="icon ghost" title="Move earlier" aria-label="Move earlier" disabled={i <= lo} onClick={() => move(-1)}>{c.type === 'period' ? <ArrowLeft /> : <ArrowUp />}</button><button class="icon ghost" title="Move later" aria-label="Move later" disabled={i >= hi} onClick={() => move(1)}>{c.type === 'period' ? <ArrowRight /> : <ArrowDown />}</button></>}
      {store.canPlay && <button class="icon ghost" title="Edit" aria-label="Edit" onClick={() => ui.set({ panel: { edit: id } })}><Pencil /></button>}
      {store.canPlay && !c.bookend && <button class="icon ghost danger" title="Delete" aria-label="Delete" onClick={del}><Trash2 /></button>}
    </footer>;
}
export function Inspector({ id }) {
  const t = useT(), { store, ui } = t, g = store.game, c = M.cardOf(g, id); if (!c || c.type === 'entry') return null;
  const kids = c.type === 'period' ? M.eventsOf(g, id) : c.type === 'event' ? M.scenesOf(g, id) : [], ents = M.entriesOn(g, c);
  return <Box tag="section" kind="dock" class="panel dock" aria-label="Card details">
    <header class="phead"><span class="kind"><Tone t={c.tone} />{KIND[c.type]}{c.bookend ? `, ${loc(c.bookend)}` : ''}</span><button class="icon ghost" aria-label="Close" onClick={() => ui.set({ sel: null })}><X /></button></header>
    <div class="pbody">
      <h3 class="serif big">{M.cardName(c)}</h3>
      {c.desc && <p class="pre"><Linked t={c.desc} /></p>}
      {c.setting && <><h4>Setting</h4><p class="pre"><Linked t={c.setting} /></p></>}
      {c.text && <><h4>What happens</h4><p class="pre"><Linked t={c.text} /></p></>}
      {c.type === 'scene' && <><h4>Answer</h4><p class="pre">{c.answer ? <Linked t={c.answer} /> : (M.isLiveScene(c) ? 'Being played now.' : 'The table let this one go unanswered.')}</p></>}
      <Why c={c} />{c.link && <><h4>Link to the Focus</h4><p>{c.link}</p></>}
      {c.type === 'period' && g.phase === 'play' && <SpawnLink id={id} />}
      {ents.length > 0 && <><h4>In the codex</h4><Chips items={ents.map(e => ({ id: e.id, label: e.name, onClick: () => openEntry(ui, e.id) }))} /></>}
      {kids.length > 0 && <><h4>{c.type === 'period' ? 'Events' : 'Scenes'}</h4><ul class="kids">{kids.map(k => <li key={k.id}><button onClick={() => ui.set({ sel: k.id, level: ui.s.level === 'eras' ? 'chronicle' : ui.s.level, focusOn: { id: k.id, n: Date.now() } })}><Tone t={k.tone} />{k.title || k.question}</button></li>)}</ul></>}
      <RateRow c={c} /><p class="meta">{c.by && g.players?.[c.by] ? <>Added by <Who p={g.players[c.by]} /></> : 'Made together during setup'}{c.focus && g.focuses?.[c.focus] ? <> under the Focus "{g.focuses[c.focus].text}"</> : null}{c.legacy && g.legacies?.[c.legacy] ? <> for the Legacy "{g.legacies[c.legacy].text}"</> : null}</p>
    </div>
    <CardTools id={id} />
  </Box>;
}

// ---------- Focus and Legacy ----------
export function FocusForm() {
  const { store, ui } = useT(), g = store.game, [v, set, drop] = useDraft('focus-' + g.createdAt, () => ({ t: '' }));
  useEffect(() => { store.setAct({ k: 'write', kind: 'focus' }); return () => store.setAct(null); }, []);
  const old = [...new Set([...M.legs(g).map(l => l.text), ...M.sorted(g.focuses, 'at').map(f => f.text)])];
  const go = () => { if (!store.allowed({ turn: 1 })) return; const id = M.rid(); store.commit({ ['focuses/' + id]: { text: v.t.trim(), by: store.pid, round: g.turn.round, at: Date.now() }, 'turn/focus': id, 'turn/step': 'make', 'turn/i': 0, 'turn/made': null }); drop(); ui.set({ panel: null }); };
  return <Box tag="section" kind="dock" class="panel dock form" aria-label="Choose the Focus"><FormHead title="Choose the Focus" onClose={() => ui.set({ panel: null })} />
    <div class="pbody"><p class="hint">Everything made this round has to relate to it. One person or one incident works better than a big idea. It can be brand new.</p>
      <Field label="Focus"><Text value={v.t} autofocus maxLength={120} onInput={t => set({ t })} placeholder="The last days of Queen Isolde" onKeyDown={e => e.key === 'Enter' && v.t.trim() && go()} /></Field>
      {old.length > 0 && <div class="field"><span class="lab">Return to something</span><div class="sugg">{old.slice(0, 8).map(o => <button key={o} onClick={() => set({ t: o })}>{o}</button>)}</div></div>}
    </div><footer class="pfoot"><span class="grow" /><button class="btn primary" disabled={!v.t.trim()} onClick={go}>Set Focus</button></footer></Box>;
}
export function LegacyForm() {
  const { store, ui } = useT(), g = store.game, me = store.pid, solo = M.seats(g).length === 1;
  useEffect(() => { store.setAct({ k: 'write', kind: 'legacy' }); return () => store.setAct(null); }, []);
  const mine = M.legs(g).filter(l => l.by === me), cap = solo ? g.settings?.legacyCap || 3 : 1, full = mine.length >= cap;
  const [f, set] = useState({ t: '', cat: 'lore', codex: true, drop: mine[0]?.id });
  const fid = g.turn.focus, cards = M.allCards(g).filter(c => c.focus && c.focus === fid);
  const opts = [...new Set([g.focuses?.[fid]?.text, ...M.vals(g.codex).filter(e => cards.some(c => M.entryOnCard(e, c))).map(e => e.name), ...cards.filter(c => c.type !== 'scene').map(c => c.title)].filter(Boolean))];
  const go = () => {
    if (!store.allowed({ turn: 1 })) return;
    const id = M.rid(), text = f.t.trim(), p = { ['legacies/' + id]: { text, by: me, at: Date.now() }, ...M.endTurnPatch(g) };
    if (full && g.legacies[f.drop]) { p[`legacies/${f.drop}/gone`] = true; if (!solo) p.legacyDrop = { ...g.legacies[f.drop], key: f.drop }; }
    const old = M.vals(g.codex).find(e => M.fold(e.name) === M.fold(text));
    if (f.codex && !old) p['codex/' + M.rid()] = { cat: f.cat, name: text, by: me, at: Date.now() };
    store.commit(p); ui.set({ panel: null });
  };
  const known = M.vals(g.codex).some(e => M.fold(e.name) === M.fold(f.t));
  return <Box tag="section" kind="dock" class="panel dock form" aria-label="Choose a Legacy"><FormHead title="Choose a Legacy" onClose={() => ui.set({ panel: null })} />
    <div class="pbody"><p class="hint">Pick something specific that appeared during this Focus and that you want to see again. You are not making anything new.</p>
      <div class="field"><span class="lab">From this round</span><div class="sugg">{opts.map(o => <button key={o} class={f.t === o ? 'on' : ''} onClick={() => set({ ...f, t: o })}>{o}</button>)}</div></div>
      <Field label="Legacy"><Text value={f.t} maxLength={90} onInput={t => set({ ...f, t })} /></Field>
      {full && (solo ? <Field label="Replaces" hint={`You keep up to ${cap} Legacies. Change this in Settings.`}><select value={f.drop} onChange={e => set({ ...f, drop: e.currentTarget.value })}>{mine.map(l => <option value={l.id} key={l.id}>{l.text}</option>)}</select></Field> : <p class="note"><Info />This replaces your Legacy "{mine[0].text}". Someone else can pick it up by dropping their own.</p>)}
      {f.t.trim() && !known && <div class="field"><label class="check"><input type="checkbox" checked={f.codex} onChange={e => set({ ...f, codex: e.currentTarget.checked })} />Also add it to Worldbuilding as</label><select aria-label="Category" value={f.cat} onChange={e => set({ ...f, cat: e.currentTarget.value })}>{Object.entries(M.CAT_ONE).map(([k, l]) => <option value={k} key={k}>{l}</option>)}</select></div>}
    </div><footer class="pfoot"><button class="btn" onClick={() => { store.commit(M.endTurnPatch(g)); ui.set({ panel: null }); }}>{mine.length ? 'Keep what I have' : 'Skip'}</button><button class="btn primary" disabled={!f.t.trim()} onClick={go}>Set Legacy</button></footer></Box>;
}
export { BookOpen, Link2, Dices };
