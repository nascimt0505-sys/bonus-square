# Scrabbled

A Scrabble score keeper for a group of friends. It is separate from Bonus Square and is not published in any store.

- `web/` is the app. The Android app packs the same files.
- `android/` is the Android wrapper. The app ID `app.tilenight.friends` must stay the same, even if the name changes, or updates won't install over the old version.

The app was first called Rack Up. This folder, the web address, the storage keys (`ru-*`) and the live-share topic (`rackup/v1`) keep that name so old links, saved games and older installs keep working.

## Rename it

Change `APP` in `web/app.js`, plus the names in `web/index.html`, `web/manifest.webmanifest` and `android/app/src/main/res/values/strings.xml`.

## Build the Android app

Put a `keystore.properties` file (never committed) in `android/`, then run `gradle assembleRelease` there. Copy the APK to both `web/Scrabbled.apk` and `web/RackUp.apk` (the first download link friends got).

Scrabble is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. This app is not affiliated with them.
