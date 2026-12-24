// Writes database.rules.json. The rules repeat the same few conditions many times, so they are generated from names.
import { writeFileSync } from 'node:fs';
const room = "root.child('rooms').child($room)", me = `${room}.child('members').child(auth.uid)`;
const all = (...x) => x.join(' && '), any = (...x) => `(${x.join(' || ')})`;
const signed = 'auth != null', gone = '!newData.exists()', fresh = '!data.exists()';
const member = all(signed, `${me}.exists()`);
const player = all(signed, `${me}.child('role').val() === 'player'`);
const host = all(signed, `${room}.child('hostUid').val() === auth.uid`);
const runs = all(player, any(`${room}.child('hostUid').val() === auth.uid`, `${room}.child('managers').child(auth.uid).val() === true`)); // host and admins
const live = all(`${room}.child('session/open').val() === true`, `${room}.child('session/lastAt').val() > now - ${room}.child('settings/idleMin').val() * 60000`);
const inSession = all(player, live);
const text = (k, n) => `(!newData.child('${k}').exists() || (newData.child('${k}').isString() && newData.child('${k}').val().length <= ${n}))`;
const LOCK_MS = 45000;
const lock = `root.child('locks').child($room).child($id)`;
const lockFree = any(`!${lock}.exists()`, `${lock}.child('uid').val() === auth.uid`, `${lock}.child('at').val() < now - ${LOCK_MS}`);
const w = (cond, extra) => ({ '.write': cond, ...extra });
const card = (...v) => w(null, { $id: w(inSession, { '.validate': all("newData.child('ord').isNumber()", ...v) }) });
const maker = s => `${room}.child('players').child(${s}.child('by').val())`;
const mayTouch = s => any(`!${s}.child('by').isString()`, `${s}.child('by').val() === auth.uid`, `!${maker(s)}.child('share').exists()`, `${maker(s)}.child('share').val() === 'all'`, all(`${maker(s)}.child('share').val() === 'some'`, `${maker(s)}.child('allow').child(auth.uid).val() === true`));
const newRate = "newData.parent().parent().parent().parent().child('ratings').child($room).child(auth.uid).child($card)", rise = k => `(newData.child('${k}').val() - (data.child('${k}').exists() ? data.child('${k}').val() : 0))`;
const strip = o => { delete o['.write']; return o; };

const rules = {
  rooms: { $room: {
    '.read': member,
    // Only two writes touch the whole room: its creation, and its deletion by the host. Everything else is decided further down.
    '.write': all(signed, any(all(fresh, "newData.child('hostUid').val() === auth.uid", "newData.child('members').child(auth.uid).child('role').val() === 'player'", "newData.child('invite').isString()", "newData.child('settings/idleMin').isNumber()"), all(gone, "data.child('hostUid').val() === auth.uid"))),
    // ----- cards and everything that belongs to a turn: only while a session is running -----
    ...Object.fromEntries(['bigPicture', 'phase', 'setupStep', 'setup', 'firstPass', 'focuses', 'legacies', 'legacyDrop', 'turn', 'activeScene', 'push', 'poll', 'rest'].map(k => [k, w(inSession)])),
    // The Palette belongs to the setup. Whether it can change later is for the host to say.
    palette: w(all(inSession, any(`${room}.child('phase').val() !== 'play'`, `${room}.child('settings/palEdit').val() !== false`))),
    periods: strip(card(text('title', 300), text('desc', 20000))),
    events: strip(card(text('title', 300), text('desc', 20000), "newData.child('period').isString()")),
    scenes: strip(card(text('question', 1000), text('text', 50000), "newData.child('event').isString()")),
    // Drawings, arrows, texts and notes: their maker decides who else may change them. Admins always may.
    notes: { $id: w(all(inSession, any(runs, all(any(fresh, mayTouch('data')), any(gone, 'data.exists()', mayTouch('newData'))))), { '.validate': "!data.exists() || newData.child('by').val() === data.child('by').val()" }) },
    // ----- worldbuilding: any time, but never over somebody who has the page open -----
    codex: { $id: w(all(player, lockFree), { '.validate': all("newData.child('name').isString()", text('name', 200), text('desc', 20000), text('body', 3000000)) }) },
    groups: w(player), groupsSet: w(player),
    // The notebook of the table: open at any time. Everybody changes their own notes only, the host and admins may change all.
    book: { $id: w(all(player, any(runs, all(any(fresh, "data.child('by').val() === auth.uid"), any(gone, "newData.child('by').val() === auth.uid")))), { '.validate': all("newData.child('t').isString()", text('t', 4000), "newData.child('by').isString()", "(!data.exists() || newData.child('by').val() === data.child('by').val())") }) },
    // How often a card was loved, without names. It can only grow, and only together with a new rating of one's own.
    likes: { $card: w(all(player, 'newData.exists()'), { '.validate': any(`!${room}.exists()`, all(`!root.child('ratings').child($room).child(auth.uid).child($card).exists()`, `${newRate}.exists()`, `${rise('s')} === ${newRate}.child('s').val()`, any(all(`${newRate}.child('h').val() === true`, `${rise('h')} === 1`), all(`!${newRate}.child('h').exists()`, `${rise('h')} === 0`)))) }) },
    chat: { $id: w(all(player, any(gone, all(fresh, "newData.child('by').val() === auth.uid"))), { '.validate': text('t', 4000) }) },
    // ----- people -----
    members: { $uid: {
      '.write': all(signed, any(
        all('$uid === auth.uid', gone, `${room}.child('hostUid').val() !== auth.uid`), // leave
        all('$uid === auth.uid', `!${room}.child('banned').child(auth.uid).exists()`, any(`newData.child('via').val() === ${room}.child('invite').val()`, "(data.exists() && newData.child('via').val() === data.child('via').val())")), // join, or sit down later
        all(`${room}.child('hostUid').val() === auth.uid`, '$uid !== auth.uid', gone))), // removed by the host
      '.validate': all("newData.child('role').val().matches(/^(player|watcher)$/)", "newData.child('via').isString()"),
    } },
    players: { $uid: {
      '.write': any(all(player, '$uid === auth.uid', 'newData.exists()'), all(host, 'data.exists()', 'newData.exists()')),
      '.validate': all("newData.child('name').isString()", "newData.child('name').val().length >= 1", "newData.child('name').val().length <= 24", "newData.child('ord').isNumber()"),
    } },
    managers: { $uid: w(all(host, any(gone, `${room}.child('members').child($uid).child('role').val() === 'player'`)), { '.validate': 'newData.val() === true' }) },
    banned: { $uid: w(all(host, '$uid !== auth.uid')) },
    invite: w(host, { '.validate': 'newData.isString() && newData.val().length === 14' }),
    hostUid: w(all(host, `${room}.child('members').child(newData.val()).child('role').val() === 'player'`)),
    settings: w(runs, { '.validate': "newData.child('idleMin').isNumber() && newData.child('idleMin').val() >= 5 && newData.child('idleMin').val() <= 720",
...Object.fromEntries(['skip', 'palEdit'].map(k => [k, { '.validate': all('newData.isBoolean()', any('newData.val() === data.val()', `!${room}.exists()`, host)) }])) }), // whether turns can be passed and the Palette can change is for the host to say
    name: w(runs, { '.validate': 'newData.isString() && newData.val().length >= 1 && newData.val().length <= 60' }),
    session: {
      '.write': all(runs, 'newData.exists()'),
      '.validate': all("newData.child('open').isBoolean()", "newData.child('lastAt').isNumber()"),
      open: { '.validate': any('newData.val() === false', "newData.parent().child('lastAt').val() === now") },
      lastAt: w(inSession, { '.validate': 'newData.val() === now || newData.val() === data.val()' }), // playing keeps the session awake, but cannot wake it up again
    },
  } },
  // Knowing the code is the invitation. Codes cannot be listed, and the host can replace them.
  invites: { $code: {
    '.read': signed,
    '.write': all(signed, any(all(fresh, "root.child('rooms').child(newData.child('room').val()).child('hostUid').val() === auth.uid", "root.child('rooms').child(newData.child('room').val()).child('invite').val() === $code"), all('data.exists()', gone, "root.child('rooms').child(data.child('room').val()).child('hostUid').val() === auth.uid"))),
    '.validate': "newData.child('room').isString()",
  } },
  // Votes: readable by their owner only, until the Push is revealed. After that they cannot change.
  ballots: { $room: { '.write': all(host, gone), $push: {
    '.read': all(member, `${room}.child('push/id').val() === $push`, `${room}.child('push/revealed').val() === true`),
    $uid: { '.read': all(signed, 'auth.uid === $uid'), '.write': all(inSession, 'auth.uid === $uid', `${room}.child('push/id').val() === $push`, `${room}.child('push/revealed').val() !== true`),
      v: { $for: { '.validate': 'newData.isNumber() && newData.val() >= 1 && newData.val() <= 5' } } },
  } } },
  // Hearts and stars: readable by their owner only, given once, never changed.
  ratings: { $room: { '.write': all(host, gone), $uid: { '.read': all(signed, 'auth.uid === $uid'), $card: w(all(player, 'auth.uid === $uid', fresh), { '.validate': all("newData.child('s').isNumber()", "(newData.child('s').val() === 1 || newData.child('s').val() === 2 || newData.child('s').val() === 3)", "(!newData.child('h').exists() || (newData.child('h').val() === true && newData.child('s').val() === 3))") }) } } },
  private: { $room: { $uid: { '.read': all(signed, 'auth.uid === $uid'), '.write': all(member, 'auth.uid === $uid') } } },
  live: { $room: { '.read': member, '.write': all(host, gone), $kind: { $who: w(all(signed, "$who.beginsWith(auth.uid + '_')", any(gone, `${me}.exists()`))) } } },
  // One person per worldbuilding page. A lock that is not renewed runs out by itself.
  locks: { $room: { '.read': member, '.write': all(host, gone), $id: w(all(player, any(fresh, "data.child('uid').val() === auth.uid", `data.child('at').val() < now - ${LOCK_MS}`)), { '.validate': all("newData.child('uid').val() === auth.uid", "newData.child('at').val() === now") }) } },
  // Written once, never edited. Only the host can remove old entries, or add the marked ones that come with a game file.
  ...Object.fromEntries([['history', 'i', 60000], ['details', 'p', 9000000]].map(([k, f, n]) => {
    const own = all("newData.child('by').val() === auth.uid", "newData.child('at').val() === now", "!newData.child('old').exists()"), old = all(host, "newData.child('old').val() === true", "newData.child('at').isNumber()", "newData.child('at').val() <= now", "newData.child('by').isString()");
    const each = w(any(all(player, fresh), all(host, gone)), { '.validate': all(any(own, old), `newData.child('${f}').isString()`, `newData.child('${f}').val().length < ${n}`) });
    return [k, { $room: k === 'history' ? { '.read': member, '.write': all(host, gone), '.indexOn': ['at'], $id: each } : { '.write': all(host, gone), $id: { '.read': member, ...each } } }];
  })),
  media: { $room: { '.write': all(host, gone), $id: { '.read': member, '.write': player, '.validate': 'newData.isString() && newData.val().length < 1500000' } } },
  // A player's own list of tables, so a recovery code brings the list along.
  users: { $uid: { '.read': all(signed, 'auth.uid === $uid'), '.write': all(signed, 'auth.uid === $uid') } },
};
writeFileSync(new URL('../database.rules.json', import.meta.url), JSON.stringify({ rules }, null, 2) + '\n');
console.log('database.rules.json written');
