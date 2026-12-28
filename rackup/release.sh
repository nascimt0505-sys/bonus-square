#!/bin/sh
# Builds the signed Android app and gets web/ ready to publish.
# Usage: ./release.sh "What changed" "Another change"
# Raise versionCode and versionName in android/app/build.gradle first (and VERSION in web/app.js, the cache name in web/sw.js).
# Needs ANDROID_HOME and android/keystore.properties. GRADLE_ARGS is passed on to gradle.
set -e
cd "$(dirname "$0")"
(cd android && gradle --no-daemon -q $GRADLE_ARGS assembleRelease)
# The app's older names stay as download addresses: installed apps and links friends have point at them.
for n in Scrabbler Scrabbled RackUp; do cp android/app/build/outputs/apk/release/app-release.apk "web/$n.apk"; done
# version.json is what "Check for updates" in the app reads.
python3 - "$@" <<'PY'
import hashlib, json, sys
out = json.load(open('android/app/build/outputs/apk/release/output-metadata.json'))['elements'][0]
apk = open('web/Scrabbler.apk', 'rb').read()
json.dump({'code': out['versionCode'], 'name': out['versionName'], 'size': len(apk), 'sha256': hashlib.sha256(apk).hexdigest(), 'notes': sys.argv[1:]}, open('web/version.json', 'w'), indent=1)
PY
cat web/version.json
