# Scrabbler

A Scrabble score keeper for a group of friends. It is separate from Bonus Square and is not published in any store.

- `web/` is the app. The Android app packs the same files.
- `android/` is the Android wrapper. The app ID `app.tilenight.friends` must stay the same, even if the name changes, or updates won't install over the old version.

The app was first called Rack Up, then Scrabbled. This folder, the storage keys (`ru-*`) and the live-share topic (`rackup/v1`) keep that name so old links, saved games and older installs keep working. The first web address, rack-up-friends.vercel.app, stays up and offers to move saved games to scrabbler-app.vercel.app.

## Rename it

Change `APP` in `web/app.js`, plus the names in `web/index.html`, `web/manifest.webmanifest` and `android/app/src/main/res/values/strings.xml`.

## Build the Android app

Put a `keystore.properties` file (never committed) in `android/`, raise the version, then run `./release.sh "What changed"`. It builds the APK, copies it to the three download names friends have links to, and writes `web/version.json`.

**Check for updates** in the app's Settings reads `version.json` from scrabbler-app.vercel.app, so friends can update as soon as `web/` is published. Every release needs a higher `versionCode` and the same signing key.

Scrabble is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. This app is not affiliated with them.
