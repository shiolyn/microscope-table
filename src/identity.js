// A player is one random secret. The hidden Firebase account is derived from it, so there is nothing to sign up for,
// and the same person can be moved to another device with a single recovery code.
import { ls } from './store.js';

const AB = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O, U
const ID = 8, SECRET = 22; // characters: 40 bits to find the account, 110 bits to open it
const pickChars = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => AB[b & 31]).join('');
const check = s => { let h = 7; for (const c of s) h = (h * 33 + AB.indexOf(c)) % 1021; return AB[h >> 5] + AB[h & 31]; };
const group = s => s.replace(/(.{4})(?=.)/g, '$1-');
export const newCode = (id = pickChars(ID)) => { const b = id + pickChars(SECRET); return group(b + check(b)); };
/** Accepts sloppy typing: spaces, dashes, lower case, O for 0, I or L for 1. Returns null when a character is wrong. */
export function readCode(text) {
  const s = String(text || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  if (s.length !== ID + SECRET + 2 || [...s].some(c => !AB.includes(c))) return null;
  const b = s.slice(0, -2); return check(b) === s.slice(-2) ? { id: b.slice(0, ID), secret: b.slice(ID), code: group(s) } : null;
}
const hash = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
/** The address belongs to the project itself and has no mailbox, so nobody can ask for a password reset. */
export async function accountOf(code, domain) {
  const c = readCode(code); if (!c) throw new Error('bad-code');
  return { email: `p${hex(await hash('microscope-id:' + c.id)).slice(0, 30)}@${domain}`, password: hex(await hash('microscope-key:' + c.id + c.secret)) };
}

const KEY = 'identity';
export const savedCode = () => ls.get(KEY);
const once = f => (navigator.locks ? navigator.locks.request('microscope-identity', f) : f()); // two tabs must not make two players

/** Signs in quietly: reuse the session, else the saved code, else become a new player. */
export async function signIn(A, auth, domain) {
  await auth.authStateReady();
  return once(async () => {
    const code = savedCode();
    if (auth.currentUser && code) return auth.currentUser;
    if (code) { const a = await accountOf(code, domain); return (await A.signInWithEmailAndPassword(auth, a.email, a.password)).user; }
    if (auth.currentUser) await A.signOut(auth);
    for (let i = 0; ; i++) {
      const fresh = newCode(), a = await accountOf(fresh, domain);
      try { const u = (await A.createUserWithEmailAndPassword(auth, a.email, a.password)).user; ls.set(KEY, fresh); return u; } catch (e) { if (e.code !== 'auth/email-already-in-use' || i > 3) throw e; }
    }
  });
}
/** Becomes the player behind a recovery code. The player this device had before is replaced. */
export async function useCode(A, auth, domain, text) {
  const c = readCode(text); if (!c) throw new Error('bad-code');
  const a = await accountOf(c.code, domain), u = (await A.signInWithEmailAndPassword(auth, a.email, a.password)).user; ls.set(KEY, c.code); return u;
}
/** Same player, new code. The old code stops working everywhere. */
export async function renewCode(A, auth, domain) {
  const old = readCode(savedCode()); if (!old || !auth.currentUser) throw new Error('bad-code');
  const a = await accountOf(old.code, domain), next = newCode(old.id), b = await accountOf(next, domain);
  await A.reauthenticateWithCredential(auth.currentUser, A.EmailAuthProvider.credential(a.email, a.password));
  await A.updatePassword(auth.currentUser, b.password); ls.set(KEY, next); return next;
}
