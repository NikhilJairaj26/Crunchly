#!/usr/bin/env bash
# Used by .github/workflows/app-check.yml: starts the site, installs the app on a small phone and runs the flows.
set -u
cd "$(dirname "$0")/../.."
OUT="$PWD/mobile/.maestro/out"
mkdir -p "$OUT"
npm start > "$OUT/site.log" 2>&1 &
for _ in $(seq 60); do (exec 3<> /dev/tcp/localhost/3000) 2> /dev/null && break; sleep 1; done
adb reverse tcp:3000 tcp:3000
adb shell wm size 720x1280
adb shell wm density 320 # 360 x 640, about the smallest phone still in use
adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
failed=0
cd "$OUT"
for flow in visitor cook social newcomer dark; do
  if [ "$flow" = dark ]; then adb shell cmd uimode night yes; fi
  maestro test --debug-output "$OUT/debug-$flow" --flatten-debug-output "../$flow.yaml" || failed=1
done
adb logcat -d -s ReactNativeJS:V AndroidRuntime:E > "$OUT/app.log"
cat "$OUT/app.log"
exit $failed
