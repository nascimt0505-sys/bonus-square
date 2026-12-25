<p align="center"><img src="metadata/icon.png" width="96" alt="Bonus Square icon"></p>

# Bonus Square

A modern score keeper for game nights: word tile games like Scrabble, card games, Monopoly-style money games, ping pong, darts, golf, life counters and anything else with points. For Android, and in any browser (iPhone too).

<p align="center">
  <img src="metadata/screenshots/1-game.png" width="200" alt="Game screen">
  <img src="metadata/screenshots/2-home.png" width="200" alt="Home with game types and leaderboard">
  <img src="metadata/screenshots/3-stats.png" width="200" alt="Stats with activity heatmap">
  <img src="metadata/screenshots/4-pingpong.png" width="200" alt="Ping pong with serve tracking">
</p>

## Features

- **Game types:** word tiles (+50 bingo, rack maths at the end), card games (targets, most or fewest points, minus points), property trading (cash, bank, pay a player, Pass GO), ping pong (games to 11 or 21, win by 2, serve tracking, best of 3/5/7), darts (301/501/701 with bust rule), golf (9 or 18 holes), life counter and "any game"
- **Tournament brackets** for players or teams, with byes, for any game type. Play a match in the app and the winner moves on by itself
- **Player profiles** with colours, emoji avatars, win rate, streaks, a personal heatmap and 12 achievements
- **Stats:** games played, hours, day streak, 18-week activity heatmap, records and full history with filters
- **Weekly leaderboard**, score-over-time charts, winner screen with confetti, Share results and Rematch
- **Tools:** dice, coin flip, who goes first, word check with definitions (free ENABLE word list)
- **Optional online play:** share a game with a 6-letter code or link. Friends on any phone can watch the live scores, or the host can let everyone enter their own. Friends get word check too. No sign-up
- Dark glass design with 7 accent colours, light mode, background glow, reduced motion, Tiles/List/Focus layouts, keypad size, left-handed mode, turn timer, sounds and vibration
- Works offline. No ads, no account, no tracking. Games from 1.x carry over

## Download

Get it from [Orion Store](https://github.com/RookieEnough/Orion-Store), or download the APK from [Releases](../../releases/latest).

**Web version** (iPhone, iPad, laptops): https://nascimt0505-sys.github.io/bonus-square/ . In Safari tap Share, then Add to Home Screen, and it works like an app, offline too.

## Privacy

Bonus Square collects no data. Online play is optional: it sends only a shared game's names and scores through a public relay under a random code. See [PRIVACY.md](PRIVACY.md).

## Building

The app's screens are a single web page in [`web/`](web/), shown in an Android WebView. To build:

```
./gradlew assembleRelease
```

Releases are built and signed by GitHub Actions when a tag like `v1.0` is pushed. The signing key is kept in the repository's Actions secrets, never in the code.

## Credits and licences

- App code: MIT licence, see [LICENSE](LICENSE)
- Word list: ENABLE (public domain)
- Definitions: [Open English WordNet](https://en-word.net/) (CC BY 4.0)
- Fonts: Manrope and JetBrains Mono (SIL Open Font License 1.1)

SCRABBLE® is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. MONOPOLY® is a trademark of Hasbro, Inc. These names only describe which games you can keep score for. Bonus Square is an independent app and is not made or endorsed by, or affiliated with, any of these companies.
