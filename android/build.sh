#!/usr/bin/env bash
# Run in the repo root, with Android SDK Build Tools in PATH and JDK 17+.
set -euo pipefail
platform="$ANDROID_HOME/platforms/android-35/android.jar"
if [[ ! -r "$platform" ]]; then
  platform=$(find "$ANDROID_HOME/platforms" -name android.jar | grep -E '/android-[0-9]+/android.jar$' | sort -V | tail -1)
fi
test -r "$platform"
export SOURCE_DATE_EPOCH=1704067200
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{classes,res/drawable-xxxhdpi,dex} build
cp icon-192.png "$work/res/drawable-xxxhdpi/derby.png"
aapt2 compile --dir "$work/res" -o "$work/icons.zip"
aapt2 link -I "$platform" --manifest android/AndroidManifest.xml -o "$work/base.apk" "$work/icons.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -d "$work/classes" android/MainActivity.java
d8 --min-api 26 --lib "$platform" --output "$work/dex" "$work"/classes/io/github/gansant75/derby/*.class
(cd "$work/dex" && touch -d "@$SOURCE_DATE_EPOCH" classes.dex && zip -X -q "$work/base.apk" classes.dex)
zipalign -f 4 "$work/base.apk" build/unsigned.apk
aapt2 dump badging build/unsigned.apk
