#!/bin/sh
# Packs the app and its server for Vercel. Run from the folder where Vercel builds; $1 is the rackup folder.
set -e
out="$PWD/.vercel/output"; fn="$out/functions/api.func"
rm -rf "$out"; mkdir -p "$out/static" "$fn"
cp -r "$1/web/." "$out/static/"
(cd "$1/server" && npm ci --no-audit --no-fund && npx esbuild index.js --bundle --platform=node --target=node22 --format=esm --external:pg-native \
  --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" --outfile="$fn/index.mjs")
cp "$1/web/words.js" "$1/web/version.json" "$fn/"
echo '{"runtime":"nodejs22.x","handler":"index.mjs","launcherType":"Nodejs","shouldAddHelpers":false,"maxDuration":30,"regions":["iad1"]}' > "$fn/.vc-config.json"
cat > "$out/config.json" <<'J'
{"version":3,
 "routes":[{"src":"/api(/.*)?","dest":"/api"},{"src":"/get/?","dest":"/get.html"},{"handle":"filesystem"}],
 "crons":[{"path":"/api/alive","schedule":"0 9 * * *"}]}
J
