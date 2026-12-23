# Microscope table: setup

Solo play needs no setup. Shared tables need a free Firebase project (the database) and a place for the page (GitHub Pages). Both are set up once, in the browser, with nothing to install.

## 1. Firebase
1. Create a project at https://console.firebase.google.com. Analytics can stay off. Stay on the free Spark plan.
2. **Realtime Database** (not Firestore): Create database, Belgium (`europe-west1`), **locked mode**.
3. **Rules** tab: replace everything with the content of `database.rules.json` and press Publish.
4. **Authentication**, Sign-in method: enable **Email/Password** (only the first switch).
5. Project overview, web icon `</>`: register an app without Hosting. Copy the block from `const firebaseConfig` to `};` into `firebase-config.js`. It must contain `databaseURL`. If it does not, copy that address from the top of the Realtime Database page.

Nobody signs up with an email address. The app makes a hidden account for each player from their recovery code.

## 2. GitHub
1. Create a public repository with a README.
2. Settings, Pages, Source: **GitHub Actions**.
3. Upload the content of this folder, `.github` included.
4. The Actions tab shows **Test and publish**. When it turns green, the address of the site is in its `publish` box.

Every later upload is tested and published the same way. If a test fails, the old site stays.

If `database.rules.json` changed in an update, paste it into the Rules tab again.

## If something does not work
- **Email/Password sign-in is off:** step 1.4.
- **Firebase refused the request:** step 1.3.
- **publish fails with "Get Pages site failed":** step 2.2, then Actions, Re-run failed jobs.
- **firebase-config.js is missing databaseURL:** step 1.5.

## Who can do what
- A table can be read by its members only. The invite link lets people in, to play or to watch. The host can replace the link and remove people. A removed player cannot come back as that player, with any link. On a fresh device they would count as a stranger, so send the new link only to people you want.
- Period, Event and Scene cards, the Palette, the Focus, Legacies, drawings and shared notes change only while a session runs. A session ends by itself after a quiet hour. Worldbuilding is always open to players, one writer per page.
- Every player decides who else may change their drawings, arrows, texts and notes: everyone, chosen people or nobody. The host and admins always can. Admins also run sessions and change the table settings.
- Unfinished cards are not sent to anyone. Votes and private notes are readable by their owner only. Votes open when everyone has voted, or when the table opens them early.
- The database enforces all of this, not only the page. The one exception: the owner of the Firebase project can see everything in the console.

## Files, changes and playing without a connection
- **Latest changes** lists who changed what and when, with the old and the new text. The host can bring old versions and deleted cards back. The last 1000 changes and the last 20 versions of every article are kept. Lines cannot be edited or forged, but a player with a changed copy of the page could leave some out.
- A **game file** (Export) holds one history and can be shared. A **transfer file** (home page) holds the player: seats, host rights and all solo histories. Never share it.
- Without a connection a table opens as this device last saw it, for reading only.

## For developers
`npm ci`, then `npm run build`, `npm test`, `npm run test:rules` (needs Java 25). The rules are generated: edit `rules/build-rules.mjs` and run `npm run rules`. `deploy.bat` is an alternative that uses Firebase Hosting instead of GitHub Pages.
