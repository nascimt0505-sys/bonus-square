# Sqiggle

A Scrabble score keeper for a group of friends. It is separate from Bonus Square and is not published in any store.

- `web/` is the app. The Android app packs the same files.
- `android/` is the Android wrapper. The app ID `app.tilenight.friends` must stay the same, even if the name changes, or updates won't install over the old version.

The app was first called Rack Up, then Scrabbled, then Scrabbler, and for a moment each Squiggle and Sqiggler. The people who use it are Sqigglers. This folder, the storage keys (`ru-*`) and the live-share topic (`rackup/v1`) keep the first name, and the web address, `Scrabbler.apk`, the `scrabbler://` sign-in link and the database keep the third, so old links, saved games and older installs keep working. The first web address, rack-up-friends.vercel.app, stays up and offers to move saved games to sqiggle.vercel.app. The second, scrabbler-app.vercel.app, keeps working in full for people who already use it (installed apps up to 3.13 look for updates there) and sends newcomers to sqiggle.vercel.app. So do playsquiggle.vercel.app and sqiggler.vercel.app, where versions 3.14 to 3.16 look for updates.

## Rename it

Change `APP` in `web/app.js`, plus the names in `web/index.html`, `web/manifest.webmanifest` and `android/app/src/main/res/values/strings.xml`.

## App logos

Settings > App logo lets each person pick the app's icon. `web/logos.js` is the only place the logos are drawn. After changing or adding one, run `node tools/make-logos.mjs`, which writes the Android icons, the manifest entries and the web icons. The first logo is the default.

Android can't change an icon, so each logo is its own way into the app (an `activity-alias`), and `Logo.java` switches one on and the others off when the app goes out of sight. Never remove or rename a logo that was released, and never rename the `.MainActivity` entry: phones using it would lose the icon. The choice stays on the phone. On an iPhone the icon is fixed when the app is added to the Home Screen.

## Puzzles

`web/puzzles.js` holds thirteen daily games and a weekly crossword and `web/puzzles.css` their look. The date picks the puzzle, so everyone gets the same one and nothing is downloaded. Sudoku, Domino Fit and Layers are made on the phone from the date: changing their makers changes puzzles people may have half finished. The word games read `web/puzdata.js`, made by `tools/make-puzzles.mjs`. Daily Rack, which also sits on top of Home, reads `web/rackdata.js`, made by `tools/make-racks.mjs`; only add to its end, because the day picks the rack. Fours, Word Trails, Quick Cross, Midi Cross and the weekly Sunday Cross are written by hand in `tools/handmade.mjs`, with crossword clues in `tools/clues.mjs`; `tools/make-handmade.mjs` checks them, lays out the Word Trails boards and writes `web/puzhand.js`. To add puzzles, put them at the end of a list, run the script, and add a `[start day, new length]` line to `ADDED` in `web/puzzles.js` (for Sunday Cross the start is a week number). Never change an old line or entry, because that would move or change puzzles people may have half finished.

Each game's choices are listed in `OPTS` in `web/puzzles.js`. A line there adds the switch to Settings > Games and its starting value; read it with `opt(name)`. Every game in `GAMES` also gets a "Show this puzzle" switch. Draw letter keys with `keyboard({key, space, enter})`, whose keys send `del`, `enter` and `space`. Settings > Keyboard > Layout picks between the classic three rows and a phone layout with a space bar and Delete right above Enter. Set `--kx` in `puzzles.css` for a game that uses it, so the board gives way when the keyboard is taller or raised. The keyboard's own settings (`KB` in `web/app.js`, saved as `ru-kb`) stay on the phone and are not synced.

Games against the computer can teach: `board.js` has a Help button (`tip` picks one move a turn, and each hint tells more about it), the meaning of the word being spelled (`lesson`, with `meaning` in `app.js`), and racks sorted into words (`spell` in `engine.js`). The switches are under Settings > Games.

Rare Find and Close Call follow the rules of Krillion and Plain (points, timers, depth and height, bonus, golden round), with our own names, art, prompts and facts. In `gems` in `web/quizdata.js` every prompt has one best answer and a few that only sound clever. They are in `web/quiz.js` and `web/quiz.css`. Their prompts and answers are in `web/quizdata.js` and their facts in `web/quizfacts.js`; run `node tools/check-quiz.mjs` after changing either. Both fill the whole screen (`full:true`): `fullScreen()` in app.js hides the phone's bars, in the Android app through `immersive`, and the sea or sky is drawn behind everything. The chosen rounds are saved with a started puzzle, so new prompts never change one that is half finished. New prompts and questions go at the end of their list, and `UPDATES` in `web/quiz.js` gets the new length at the end of its line: the new ones then come up as soon as the older ones have run out, and earlier days stay as they were. Publish before a list runs out; the check says when that is. A list written as `@animals B` gathers everything with that first letter from the lists in `GROUPS` and from `more`.

The rules are common puzzle types, but the names, artwork and puzzles are our own. Never copy a newspaper's puzzles, names or look.

## Card games

Poker (Texas hold'em against five computer players) is on the Games page. `web/deck.js` holds the rules and the computer players and has no page code; run `node tools/check-cards.mjs` after changing it. `web/cards.js` draws the tables and takes turns, and `web/cardfx.js` compares each drawing with the one before and adds the movement, sound and vibration. On purpose, only cards turning over and numbers counting move. What the table shows is picked under Customize > Layout (`LAY` in `web/decks.js`, saved in the setting `ckl`). The twelve computer players are `BOTS` in `web/deck.js`, each with its own numbers for how it plays; the check prints how many hands they play and how often they go all in. They only get their own two cards and the table. Shuffling uses the phone's secure random numbers.

The blinds of a cash table follow what the first player brings (`blinds` in `web/deck.js`, also used by the server): about 50 to 100 big blinds. Apps send `big: 2` to say that they know any blinds; older ones only hear about tables they can show.

Tournaments are a poker table with `tour` set (`tour`, `TOUR` and `PAYS` in `web/deck.js`): six players, 1,500 chips each, blinds up every six hands, 65% of the buy-ins for first place and 35% for second. Chips there are not credits. Only against the computer so far.

Reels and the prize wheel are in `web/spins.js` and use the same free credits. Results are decided and saved before anything moves. The chances are in `SYM` and `WHEEL`; if you change them, change what `?` says too (reels give back 96% including the free spins). Credits can never be bought or cashed out, and nothing here may cost real money.

Poker with friends is `web/tables.js` and `server/poker.js`. The server runs the same `web/deck.js`, keeps the deck and every hand to itself, and only tells a phone its own two cards. Nothing runs between requests: an open table asks for news about once a second, and each request first plays whatever was due (`tick`), so a table nobody looks at stands still. A turn lasts 30 seconds; someone who misses two sits out, and after ten minutes away gets their credits back. Whoever opens a table can only invite friends, and a person sits at one table at a time. Credits brought to a table or taken from it travel as lines in the table `chips`: the sign-in that sees a line first counts it and then tells the server, so nothing is counted twice.

They are played with free credits, which can't be bought, sold or cashed out; keep it that way. Everyone starts with 1,000, and gets 500 a day, 100 for each of the day's puzzles they solve, and 200 whenever they run out. Credits are the setting `chips` (and `chday`, the last day the daily ones were taken), so they follow an account like other settings. The open tables (`ru-cards`) stay on the phone. A bet leaves the credits when it is made, so closing the app never gives it back. Settings > Games can hide both games.

Credits are spent on looks: card backs, card faces, tables and what happens when you win a hand. They are all in `web/decks.js`, with a price or what earns them, and the page that unlocks them. What someone unlocked, what is in use and how many hands they won are the settings `ckown`, `ck` and `ckn`. Add new looks at the end of a list and never rename an id. While a card game is open, `<html data-felt>` gives the page the colours of the table, over the app's own theme.

## The You page

`web/engine.js` holds the board game's rules, scoring and move finder (no page code, so it runs in Node too), and `web/board.js` draws the board and takes turns. A game played in the app is an ordinary saved game with an extra part, `g.B`. The bonus square layout is our own. Games against the computer are kept but left out of stats. `web/levels.js` grades every word in `words.js` with 2 bits (0 rare, 1 known, 2 everyday, 3 never played by the computer); it has to be made again if `words.js` changes.

`web/online.js` and `server/matches.js` run online games between two to four friends. Whoever starts must be friends with everyone; the others see each other's username, picture and level. In a game for three or four, leaving puts your tiles back in the bag and the rest play on, and the others can go on without someone who hasn't moved for a week. Apps from before 3.32 never get those games, and `users.many` says whose app can show them. The server deals, keeps the bag and every rack, and checks each move with the same `engine.js` and `words.js`, so a phone only knows its own tiles. The app asks for news while it is open, and a notification brings it when it is closed. A finished game is saved on both phones as an ordinary game.

`web/profile.js` draws the profile page, and `web/art.js` holds the tile characters and everything that can be earned, with its goal. Level, play style, stats and awards are worked out from the games on the phone. Nothing that was free before 2.0 needs earning.

Friends need an account. Each phone sends the server a small card (picture, level, play style, stats, awards, wins this month), and only accepted friends can read it. The card never holds games or the names of other players. An invite link is `#friend=username`. Anyone signed in can search for part of a username (`friends/find`), which gives usernames and nothing else.

`web/presence.js` shows which friends have the app open. While it is on screen it calls `online` once a minute, which notes the time in `users.seen` and answers with the friends seen in the last 150 seconds. Going out of sight clears it. The switch is Settings > Online status, kept on the account as `users.hide_online`: whoever hides sees nobody either. The app never learns when someone was last there.

`web/compare.js` shows friends' results on the daily puzzles, under your own result and as "Friends today" on the Games page. A finished puzzle keeps one number, `r`, which `SCORE` in that file works out and puts into words. The server route `friends/day` reads only `r`, the time and how it ended from friends' saved progress, and nothing from someone who switched `pzShare` off. Never change what a game's number means, because friends on older versions send the same one.

One avatar belongs to the developer. It shows only for an account whose `users.dev` is true, which is set by hand in the database, and the server takes it off anyone else's card. The same account has every collection item unlocked.

## Accounts

Signing in is optional. `web/account.js` is the app's side, and `server/` is the server, which runs as one Vercel function at `/api/` with a Neon Postgres database.

- Puzzle progress (`ru-puz`) is saved too, in the `puzzles` table, one row for each puzzle. It travels in the `puz` part of the same `sync` call, because versions before 3.33 would take a new kind of item for a player. Nothing is deleted. When two phones differ, the copy that is further along wins: finished, then solved, then more time played (`ms`), then the latest. The server decides, and `take()` in `web/puzzles.js` follows the same order. Anything that changes a saved puzzle must drop its fingerprint (`prints.delete`), or the change is not sent. After about 80 days only `done`, `on`, `ms` and `r` are kept.
- `server/schema.sql` makes the tables, in a schema called `scrabbler`. The server logs in as `scrabbler_api`, a database user that can only reach that schema. After adding a table, run the new part of `schema.sql` as the owner and grant `select, insert, update, delete` on it to `scrabbler_api`.
- `server/build.sh` packs `web/` and the server for Vercel. It also sets a daily visit to `/api/alive`, which clears out expired sign-ins and codes.
- `cd server && npm install && TEST_DATABASE_URL=postgres://… npm test` runs the tests. The test login needs `search_path` set to `scrabbler`. The tests erase that schema, so never point them at the real database.

Settings live in the Vercel project's environment variables, never in this repo:

| Name | For |
| --- | --- |
| `DATABASE_URL` | everything. Use Neon's pooled address, the `scrabbler_api` login and `sslmode=verify-full` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | email codes and forgotten passwords (optional) |
| `ONESIGNAL_API_KEY` | phone notifications (optional) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Continue with Google (optional) |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | Continue with Discord (optional) |

The app only shows the ways to sign in that are set up. Redeploy after changing one.

## Notifications

Settings > Notifications has five switches: your turn, friends, nudges, the daily puzzles, and new versions (Android only, since a browser updates itself). They are sent through OneSignal. Nothing starts or loads until someone turns one on.

- `web/push.js` decides everything. In the Android app it talks to `Push.java`; in a browser (and on an iPhone's Home Screen) it loads OneSignal's script, whose worker is `web/push/OneSignalSDKWorker.js`. The switches stay on the phone.
- `server/push.js` sends. A phone's OneSignal id is kept in the `pushes` table with its sign-in, so signing out stops it. OneSignal is never told who a phone belongs to.
- The daily one needs no account: phones that want it carry the tag `daily`. The daily visit to `/api/alive` sends it, for 9:00 in each phone's own time zone, and OneSignal ignores a second one on the same day.
- New versions work the same way with the tag `update`, which holds the version the phone has (3.37 is 3037). The same daily visit reads `version.json` and tells phones with an older one at noon their time, once for each version. So a day with several releases brings one message, about the last of them.
- What a tap opens travels as `open`: `match:<id>`, `poker:<id>`, `friends`, `play:<username>`, `puzzles` or `update`. While the app is on screen nothing is shown, and the page fetches the news itself.
- A nudge (`web/nudge.js`, `nudge()` in `server/index.js`) asks a friend to play, or reminds whoever an online game has waited on for an hour. One person can nudge another once in four hours. "Want to play?" also shows on the friend's Home for three days, or until they start a game together, so it works without notifications.
- The kinds `turn`, `friend`, `nudge`, `daily` and `update` are also the names of Android's notification channels. Never rename them.
- OneSignal's app id is public and sits in both `push.js` files. Its Android side needs the key of our Firebase project, which is uploaded in OneSignal's dashboard.

## Sound, vibration and motion

`web/feel.js` makes every sound from plain tones and noise, so there are no audio files. Call `feel(kind, arg)`; each kind has one recipe that says what is heard and what is felt, on the same clock. Touches are short and dry, like tiles on a table. Moments are tunes, all in the same five notes, so they fit together when they overlap. A sound set only changes the instrument. Settings > Sounds picks one for everything, and any group of kinds (`GROUPS` in `web/feel.js`) can have another set or be silent; pitch and echo apply to all of them. Some recipes are timed to an animation (points flying to a score, tiles landing one by one, letters turning over, the winner's columns), so change both together. Android plays the vibrations through `Buzz.java`, which uses the best the phone can do; browsers can only switch the motor on and off.

`web/hello.js` is the opening: one line that turns into the S of the logo. Each sound set draws it its own way (`WAYS`), and a new set can add one. Keep it calm. It plays once per start, stops at a touch, and waits up to 0.3 s for the phone's sound. Its tune is `hello` in `web/feel.js`, timed to the picture. The small script at the top of `web/index.html` decides whether it plays: not with links, reduced motion, or the switch in Settings off.

Stats and Settings open from the icons on the You page, and `show()` in `web/app.js` remembers where Back goes. The Games page is `hub()` in `web/puzzles.js`. Home (`renderHome()` in `web/app.js`) is kept short on purpose: today's rack, the open game, four puzzles and the word of the day, with what they need from `PUZ.home()`. Settings > Home cards changes how its cards look (`hcard`, `hgame`, `hword`, `hpz`, `hname` and `hcorner`, all through `applyLook()` and the end of `web/app.css`). The word comes from `web/worddata.js`, written by hand; only add to its end. The four blocks stack on a phone and sit side by side, filling the window, on a computer or a sideways tablet. The other pages do the same: `pair()` in `web/app.js` splits Stats and You in two halves, Settings shows its list beside the open page, and the score page keeps the keypad open beside the scores (`BIG`). Only an open puzzle stays a narrow column. Past games and the leaderboard are in Stats, and the tools for the table are on the Games page.

## Build the Android app

Put a `keystore.properties` file (never committed) in `android/`, raise the version, then run `./release.sh "What changed"`. It builds the APK, copies it to the three download names friends have links to, and writes `web/version.json`.

`web/get.html` (at `/get`) is the page that **Share Sqiggle** in Settings sends people to: the download on Android, the Home Screen steps on iPhone, a code to scan on a computer. `web/get-qr.png` holds that address, so make a new one if the address ever changes.

**Check for updates** in the app's Settings reads `version.json` from sqiggle.vercel.app, so friends can update as soon as `web/` is published. Every release needs a higher `versionCode` and the same signing key.

The app also looks by itself when it opens. A new version gets a popup and a card on Home. The popup (`popUpdate()` in `web/app.js`) waits until Home is showing with nothing open, and comes at most about once a day, because some days bring several versions. **Later** hides both for three days for that version. **Tell me about updates** in Settings turns them off.

Scrabble is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. This app is not affiliated with them.

## Saying words out loud

Word check has a button that says the word, and an easy spelling such as KAM-ee-oh. `web/say.js` holds the logic and `web/saydata.js` the sounds, which load the first time Word check opens. The data comes from the CMU Pronouncing Dictionary (its licence is at the top of the file and must stay there). To rebuild it, run `node tools/make-say.mjs <folder of the npm package cmu-pronouncing-dictionary>`; short and unusual words are written by hand in that script. Browsers speak with `speechSynthesis`; the Android app uses the phone's own voice through `Voice.java`, because Android's WebView has no speech of its own.
