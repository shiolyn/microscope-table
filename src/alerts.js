// Tells a player that the game waits for them, also when they are looking at something else.
import * as M from './model.js';
import { ls } from './store.js';

/** What this player has to do now, as { k, id }. `id` changes with every new thing. null while the others are busy. */
export function waiting(g, pid) {
  if (!pid || M.isSolo(g)) return null;
  if (g.phase === 'setup' && g.setupStep === 2) return M.paletteTurn(g) === pid ? { k: 'palette', id: 'pal' + Object.keys(g.palette || {}).length + Object.keys(g.setup?.pass || {}).length } : null;
  if (g.phase !== 'play') return null;
  const j = M.judged(g); if (j) return j.lean?.[pid] ? null : { k: 'judge', id: 'j' + j.id };
  if (M.resting(g) && !g.rest.ready?.[pid]) return { k: 'rest', id: 'r' + g.rest.round };
  if (M.resting(g) || M.roundsOver(g)) return null;
  const sc = M.activeScene(g), p = g.push;
  if (sc) {
    if (p && sc.status === 'playing' && !p.votes) {
      const st = M.pushStage(g, p);
      if (st === 'proposals') return p.props?.[pid] || p.pass?.[pid] ? null : { k: 'push', id: p.id };
      if (st === 'vote') return p.voted?.[pid] || p.revealed ? null : { k: 'vote', id: p.id + 'v' };
      return null;
    }
    return M.sceneWaiting(g, sc)?.id === pid ? { k: sc.status, id: sc.id + sc.status } : null;
  }
  if (M.actorId(g) !== pid) return null; const t = g.turn || {};
  return { k: ['focus', 'legacy', 'explore'].includes(t.step) ? t.step : 'make', id: [t.round, t.lens, t.step === 'explore' ? 'legacy' : t.step, t.i || 0].join() }; // exploring follows choosing at once, that is still the same turn
}
export const DEFAULTS = { sound: 'away', desk: false, vol: 6 };
export const prefs = () => ({ ...DEFAULTS, ...ls.get('alerts', {}) });
export const setPrefs = p => ls.set('alerts', { ...prefs(), ...p });
/** Is the player looking at this page right now? */
export const inFront = () => !document.hidden && document.hasFocus();

let ac;
/** Two soft bell tones, made on the spot. No sound file is needed. */
export function chime(vol = prefs().vol) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + 0.03, out = ac.createGain(); out.gain.value = Math.min(1, vol / 10) * 0.5; out.connect(ac.destination);
    for (const [f, at] of [[659.25, 0], [987.77, 0.17]]) for (const [m, v] of [[1, 1], [2.76, 0.16]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(0.34 * v, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t0 + at + (m > 1 ? 0.5 : 1.25)); o.connect(g); g.connect(out); o.start(t0 + at); o.stop(t0 + at + 1.3); }
  } catch { /* no sound on this device */ }
}
/** Browsers only allow sound after the first click, so the first click prepares it. */
export function wakeSound() { const f = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch { /* none */ } removeEventListener('pointerdown', f); removeEventListener('keydown', f); }; addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f); }; }

export const deskState = () => (typeof Notification === 'undefined' ? 'none' : Notification.permission);
export const askDesk = async () => { if (deskState() === 'none') return 'none'; try { return await Notification.requestPermission(); } catch { return deskState(); } };
/** A message of the system itself. Phones only allow it through the service worker. */
export async function notify(title, body, tag) {
  if (deskState() !== 'granted') return; const o = { body, tag, renotify: true, silent: true, data: { url: location.href } };
  try { const r = await navigator.serviceWorker?.getRegistration(); if (r?.showNotification) return void (await r.showNotification(title, o)); } catch { /* try the plain way */ }
  try { const n = new Notification(title, o); n.onclick = () => { window.focus(); n.close(); }; } catch { /* not allowed here */ }
}
export async function unnotify(tag) { try { const r = await navigator.serviceWorker?.getRegistration(); (await r?.getNotifications?.({ tag }))?.forEach(n => n.close()); } catch { /* none open */ } }
