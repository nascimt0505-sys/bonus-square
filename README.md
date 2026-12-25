<p align="center"><img src="metadata/icon.png" width="96" alt="Bonus Square icon"></p>

# Bonus Square

A clean, offline score keeper for Scrabble and other word tile games, for Android.

You type in the points for each turn. Bonus Square adds them up, keeps track of whose turn it is, and saves every game.

<p align="center">
  <img src="metadata/screenshots/1-game.png" width="200" alt="Game screen">
  <img src="metadata/screenshots/2-games.png" width="200" alt="Saved games and player stats">
  <img src="metadata/screenshots/3-focus-layout.png" width="200" alt="Focus layout in the Midnight theme">
  <img src="metadata/screenshots/6-settings.png" width="200" alt="Settings with themes and layouts">
</p>

## Features

- 2 to 4 players, with a big keypad, a +50 bingo key, pass and undo
- Fix or delete any past turn from the turn history
- Optional turn timer (1, 2, 3 or 5 minutes) that buzzes at zero
- End of game: count leftover tiles and the app works out the final scores
- Winner screen with stats, **Share results** (the full score sheet) and Rematch
- Saved games, player stats (wins, average, best) and backup or restore
- Word check with definitions, using the free ENABLE word list
- Plain-language rules
- 13 themes, 9 accent colours, light or dark, and custom layouts: List, Tiles, Focus or Columns, keypad size, left-handed mode and key order
- Works fully offline. No ads, no account, no tracking

## Download

Get it from [Orion Store](https://github.com/RookieEnough/Orion-Store), or download the APK from [Releases](../../releases/latest).

## Privacy

Bonus Square collects no data and has no internet permission. See [PRIVACY.md](PRIVACY.md).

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
- Font: Manrope (SIL Open Font License 1.1)

SCRABBLE® is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. Bonus Square is an independent app and is not made or endorsed by, or affiliated with, either company.
