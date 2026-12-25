// The tutorial: how Microscope is played, in eight short steps with example cards. It runs on this screen only.
import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, Check, Compass, Crown, GraduationCap, Star, Swords, X } from 'lucide-preact';
import * as M from './model.js';
import { ls } from './store.js';
import { waiting } from './alerts.js';
import { Ctx, useT, useForce, makeUi, Avatar, Chips, Orn } from './core.jsx';
import { Box } from './motion.jsx';
import { PeriodCard, EventCard, SceneCard } from './canvas.jsx';
import { lesson, openLesson, lessonMode, skipLessons, offered, setOffered, DemoStore } from './lesson.js';

export const useLesson = () => { const f = useForce(); useEffect(() => lesson.sub(f), []); return lesson.on; };
/** Tells a player in the tutorial or on the tour when the table behind it goes on. */
export function useCall() {
  const f = useForce(), s = lesson.store; useEffect(() => s?.sub(f), [s]);
  const g = s?.game; if (!g || !s.pid || M.isSolo(g)) return null;
  return waiting(g, s.pid) ? 'The table is waiting for you.' : lesson.phase === 'lobby' && g.phase !== 'lobby' ? 'The others have started the setup.' : null;
}
export const Call = ({ text }) => (text ? <p class="call" role="status"><span>{text}</span><button class="btn mini primary" onClick={() => openLesson(null)}>Go to the table</button></p> : null);

// ---------- the boards ----------
const Say = ({ p, as, children }) => <div class="say" style={{ '--c': p?.color }}>{p && <Avatar p={p} size={30} />}<p><b>{as}</b>{children}</p></div>;
function Kinds({ g }) {
  const [k, set] = useState('period'), at = { period: { c: { ...g.periods.guild, id: 'guild' }, l: 'A whole age, seen from far above. It goes between two others.' }, event: { c: { ...g.events.breaks, id: 'breaks' }, l: 'One thing that happens inside a Period. Tell how it ends, too.' }, scene: { c: { ...g.scenes.why, id: 'why' }, l: 'One moment inside an Event. It answers a Question.' } }, C = x => ({ mark: k === x ? ' lit' : '', onSelect: () => set(x), c: at[x].c });
  return <><div class="lkinds"><PeriodCard {...C('period')} n={2} /><i class="lnk" /><EventCard {...C('event')} /><i class="lnk" /><SceneCard {...C('scene')} /></div><p class="lcap"><b>{k === 'period' ? 'Period' : k === 'event' ? 'Event' : 'Scene'}</b> {at[k].l}</p></>;
}
function Better() {
  const [v, set] = useState(null), C = (k, title) => <EventCard c={{ id: k, title, tone: 'dark' }} mark={v === k ? (k === 'b' ? ' good' : ' off') : ''} onSelect={() => set(k)} />;
  return <><p class="lcap ask">Which of these is the better Event?</p><div class="lpair">{C('a', 'The guards of the guild march on Mirel\'s workshop')}{C('b', 'The guards burn the workshop, and Mirel escapes over the roofs')}</div><p class="lcap" role="status">{!v ? 'Click one of the cards.' : v === 'b' ? <><Check />Yes. Everybody can picture what happened. How she got away could be a Scene.</> : 'This one stops too early. Do they catch her? An Event always tells that, too.'}</p></>;
}
function Played({ g, solo }) {
  const [on, set] = useState(false), P = id => (solo ? null : g.players[id]);
  return <div class="lscene"><p class="serif lq">{g.scenes.why.question}</p><Say p={P('ada')} as="Mirel">The flame hums. It never did that before.</Say>
    <Say p={P('kerem')} as={"The guild master"}><span class={on ? 'gone' : ''}>She looks around. The chair behind her is empty.</span></Say>
    {!on ? <button class="btn mini" onClick={() => set(true)}><Swords />{solo ? 'Try another idea' : 'Push another idea'}</button> : <div class="lpush"><Say p={P('me')} as={solo ? 'The other idea' : 'You'}>Her missing brother is sitting in that chair.</Say>{!solo && <p class="lvote"><span><Avatar p={g.players.kerem} size={20} />2</span><span class="win"><Avatar p={g.players.me} size={20} />5</span></p>}<p class="lcap">{solo ? 'You wrote two ways it could go and let the die choose. Now the brother is there.' : 'Everybody votes at once with one to five fingers. This idea wins, so the brother is there.'}</p></div>}</div>;
}
function Round({ g, solo }) {
  const l = [g.players.ada, g.players.me, g.players.kerem];
  return <div class="lround"><div class={solo ? 'lcol' : 'lrow'}><div class="panel leg"><i class="dia" /><span><small>Legacy</small><b class="serif">{g.legacies.l1.text}</b></span></div>{solo ? <><i class="ldown" /><EventCard c={{ ...g.events.chair, id: 'chair' }} /></> : <><i class="lnk" /><EventCard c={{ ...g.events.chair, id: 'chair' }} /></>}</div>{!solo && <div class="lturn">{l.map((p, i) => <span key={p.name}><Avatar p={p} size={42} ring={i === 1} /><b>{p.name}</b><small>{i === 0 ? 'was the Lens' : i === 1 ? <><Crown />is the Lens now</> : 'is next'}</small></span>)}</div>}</div>;
}
const STEPS = [
  { title: 'You write a history together', solo: 'You write a history', board: ({ g }) => <div class="lbig"><Orn /><p class="serif">{g.bigPicture}</p><Orn r /></div>,
    text: ['There is no game master, and nobody has a character of their own. Everybody at the table invents the history and has an equal say in it.', 'You know from the start how it ends. You play to find out how it came to that, and you may jump back and forth in time as you like.'],
    alone: ['There is no game master and no main character. You invent the whole history, and the Oracle helps with dice and ideas when you are stuck.', 'You know from the start how it ends. You play to find out how it came to that, and you may jump back and forth in time as you like.'] },
  { title: 'First comes the beginning and the end', board: ({ g }) => <div class="lends"><PeriodCard c={{ ...g.periods.start, id: 'start' }} n={1} /><i class="lnk">?</i><PeriodCard c={{ ...g.periods.end, id: 'end' }} n={2} /></div>,
    text: ['These two Periods are the borders. Everything you play falls between them. A Period is a whole age: decades, sometimes centuries.', 'Light means that it is mostly a good time, Dark means that it is mostly a sad one.'] },
  { title: 'The Palette sets the limits', board: ({ g }) => <div class="lpal">{['yes', 'no'].map(k => <div key={k}><h5 class={k}>{k === 'yes' ? 'Yes, allowed' : 'No, banned'}</h5><Chips cls={k} items={M.vals(g.palette).filter(p => p.side === k).map(p => ({ id: p.id, label: p.text }))} /></div>)}</div>,
    text: ['Under Yes goes something nobody would expect, but you want to be able to use. Under No goes something the others might expect, but you do not want at all.', 'You take turns until everybody has passed. After this you no longer plan together.'],
    alone: ['Under Yes goes something that would not usually fit, but you want to be able to use. Under No goes something that would fit, but you do not want at all.'] },
  { title: 'Every round has one Focus', board: ({ g, solo }) => <><div class="lfocus"><div class="panel lfoc"><Star /><span><small>Focus</small><b class="serif">{g.focuses.f1.text}</b></span></div>{!solo && <div class="lwho"><Avatar p={g.players.ada} size={42} ring /><em class="lens"><Crown />Lens</em></div>}</div><i class="ldown" /><div class="lpair"><EventCard c={{ ...g.events.breaks, id: 'breaks' }} /><SceneCard c={{ ...g.scenes.why, id: 'why' }} /></div></>,
    text: ['One player is the Lens and chooses what this round is about: a person, a place, an object, anything. Small and concrete works best.', 'Everything that is added in this round has to do with it. The Lens starts, and also has the last word.'],
    alone: ['You choose what this round is about: a person, a place, an object, anything. Small and concrete works best.', 'Everything you add in this round has to do with it.'] },
  { title: 'On your turn you make one thing', board: Kinds, text: ['A Period, an Event or a Scene. Click the cards to see the difference.', 'Whoever has the Lens may make two things, if one sits inside the other.'], alone: ['A Period, an Event or a Scene. Click the cards to see the difference.', 'On the first and the last turn of a round you may make two things, if one sits inside the other.'] },
  { title: 'Decide alone, and say how it ends', solo: 'Always say how it ends', board: Better,
    text: ['When it is your turn, nobody gives you ideas and you do not ask for any. The others may only ask what you mean.', 'You may invent anything and destroy anything, even what others made. It only must not contradict what is already known.'],
    alone: ['You may invent anything and destroy anything. It only must not contradict what is already known.', 'A destroyed city is never lost: you can always go back to the time before.'] },
  { title: 'Scenes are played', board: Played,
    text: ['Everybody takes a character and speaks for them. You shape the world through what your character notices. The Scene is over as soon as its Question is answered.', 'If you like another idea better, you can Push it. And if you do not want to play a Scene, you can simply tell what happens.'],
    alone: ['You speak for all characters yourself. The Scene is over as soon as its Question is answered.', 'If you do not want to play a Scene, you can simply tell what happens.'] },
  { title: 'A Legacy, and on to the next round', board: Round,
    text: ['At the end of the round, one player picks something that should not be forgotten. Then the same player adds an Event or a told Scene about one of the Legacies.', 'The next player becomes the Lens and it starts again. There is no winner and no fixed end. You stop when you like.'],
    alone: ['At the end of the round you pick something that should not be forgotten. Then you add an Event or a told Scene about one of your Legacies.', 'After that a new round starts. There is no winner and no fixed end. You stop when you like.'] },
];
export function Learn() {
  const [i, set] = useState(0), [ctx] = useState(() => ({ store: new DemoStore(), ui: makeUi() })), g = ctx.store.game, solo = !!lesson.store?.game && M.isSolo(lesson.store.game), call = useCall(), end = i === STEPS.length, s = STEPS[i], box = useRef(), next = useRef(), out = () => openLesson(null), go = n => set(Math.max(0, Math.min(STEPS.length, n)));
  useEffect(() => { next.current?.focus({ preventScroll: true }); box.current?.scrollTo(0, 0); }, [i]);
  useEffect(() => { const k = e => { if (e.key === 'Escape') { e.stopPropagation(); out(); } else if (e.key === 'ArrowRight' && !end) { e.stopPropagation(); set(x => Math.min(STEPS.length, x + 1)); } else if (e.key === 'ArrowLeft') { e.stopPropagation(); set(x => Math.max(0, x - 1)); } }; addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true); }, [end]);
  const B = s?.board, words = s && ((solo && s.alone) || s.text);
  return <Ctx.Provider value={ctx}><Box kind="scrim" class="scrim"><div class="modal learn" role="dialog" aria-modal="true" aria-label="How to play">
    <header><h2>How to play</h2><button class="icon ghost" aria-label="Close" title="Close" onClick={out}><X /></button></header>
    <div class="modal-body" ref={box}><Call text={call} />{end ? <div class="lend"><GraduationCap /><h3 class="serif">That is all you need</h3><p>While you play, the site tells you whose turn it is and what comes next, and it reminds you of the rules. You find this tutorial again in the rules booklet at the top right.</p><p>Would you like a quick look around the site as well?</p></div>
      : <div class="lstep" key={i}><div class="lboard"><B g={g} solo={solo} /></div><h3 class="serif">{(solo && s.solo) || s.title}</h3>{words.map(t => <p key={t}>{t}</p>)}</div>}</div>
    <footer>{end ? <button class="btn" onClick={() => go(i - 1)}><ArrowLeft />Back</button> : i ? <button class="btn" onClick={() => go(i - 1)}><ArrowLeft />Back</button> : <button class="btn" onClick={out}>Skip</button>}
      <span class="ldots" aria-label={`Step ${Math.min(i + 1, STEPS.length)} of ${STEPS.length}`}>{STEPS.map((_, n) => <button key={n} class={n === i ? 'on' : n < i ? 'past' : ''} aria-label={`Step ${n + 1}`} onClick={() => go(n)} />)}</span>
      {end ? <span class="row tight"><button class="btn" onClick={out}>{lesson.store ? 'Go to the table' : 'Done'}</button><button class="btn primary" ref={next} onClick={() => openLesson('tour')}><Compass />Show me around</button></span> : <button class="btn primary" ref={next} onClick={() => go(i + 1)}>Next<ArrowRight /></button>}</footer>
  </div></Box></Ctx.Provider>;
}

// ---------- where it starts ----------
/** Opens the tutorial by itself for somebody who has never seen it. Every later table only asks, during the lobby and the setup. */
export function LessonStart() {
  const { store, ui } = useT(), g = store.game, on = useLesson(), mode = lessonMode(), [gone, setGone] = useState(offered(store.id)), ready = store.pid && !store.stale && !ui.s.dlg && !on;
  useEffect(() => { if (!ready || mode !== 'new') return; const t = setTimeout(() => { setOffered(store.id); setGone(true); openLesson('game'); }, 500); return () => clearTimeout(t); }, [ready, mode]);
  if (!ready || mode !== 'ask' || gone || g.phase === 'play') return null;
  const done = () => { setOffered(store.id); setGone(true); };
  return <Box kind="rise" class="panel offer lask" role="status"><GraduationCap /><span>Go over how to play before you start?</span><button class="btn mini primary" onClick={() => { done(); openLesson('game'); }}>Start the tutorial</button><button class="btn mini" onClick={done}>Skip</button><button class="btn mini" onClick={() => { skipLessons(true); done(); }}>Always skip</button></Box>;
}
export const LessonButtons = ({ first = () => {} }) => <div class="row lbtns"><button class="btn" onClick={() => { first(); openLesson('game'); }}><GraduationCap />Start the tutorial</button><button class="btn" onClick={() => { first(); openLesson('tour'); }}><Compass />Show me around the site</button></div>;
export function LessonHome() {
  const [no, setNo] = useState(lessonMode() === 'never');
  return <section class="ident lhome"><h2>Learn the game</h2><p class="hint">Eight short steps with example cards, then a look around the site if you like.</p><LessonButtons /><label class="check"><input type="checkbox" checked={no} onChange={e => { skipLessons(e.currentTarget.checked); setNo(e.currentTarget.checked); }} />Always skip the tutorial at new tables</label></section>;
}
/** People who played here before the tutorial existed are asked, not interrupted. */
export const knowsGame = games => { if (!ls.get('learned') && (games || (ls.get('rooms', []) || []).length)) ls.set('learned', true); };
