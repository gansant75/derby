#!/usr/bin/env bash
# Install and launch the guest APK on an ephemeral Android 15 emulator.
set -euo pipefail
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
image='system-images;android-35;google_apis;x86_64'
if [[ ! -r /dev/kvm || ! -w /dev/kvm ]]; then
  sudo setfacl -m "u:$(id -un):rw" /dev/kvm
fi
sdkmanager --install 'emulator' "$image" > "$RUNNER_TEMP/sdk.log" || { tail "$RUNNER_TEMP/sdk.log"; exit 1; }
export ANDROID_AVD_HOME="$RUNNER_TEMP/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd --name DerbyPhone --package "$image" --device pixel_6 --force
if ! [[ -e "$ANDROID_AVD_HOME/DerbyPhone.ini" ]]; then
  avd=$(find "$HOME" "$RUNNER_TEMP" "$ANDROID_HOME" -type f -name DerbyPhone.ini -print -quit 2>/dev/null || true)
  test -n "$avd"
  export ANDROID_AVD_HOME="$(dirname "$avd")"
fi
emulator -list-avds | grep -Fx DerbyPhone
adb start-server
DNS=$(awk '/^nameserver / && $2 !~ /^127[.]/ && $2 ~ /^[0-9.]+$/{print $2; exit}' /run/systemd/resolve/resolv.conf /etc/resolv.conf 2>/dev/null || true)
dns_flags=()
if [[ -n "$DNS" ]]; then dns_flags=(-dns-server "$DNS"); fi
emulator "${dns_flags[@]}" -avd DerbyPhone -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader -cores 2 -memory 2500 -camera-back none >"$RUNNER_TEMP/emulator.log" 2>&1 &
emu=$!
trap 'kill "$emu" 2>/dev/null || true' EXIT
timeout 75 adb wait-for-device || { tail -30 "$RUNNER_TEMP/emulator.log"; exit 1; }
for n in {1..100}; do
  if [[ "$(adb shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]; then break; fi
  sleep 2
done
adb shell input keyevent 82
git show 998d6bf53f086b0c3d26ff51196130e7b1c6590c:Derby.apk > "$RUNNER_TEMP/previous.apk"
adb install "$RUNNER_TEMP/previous.apk"
adb install -r Derby.apk
echo "PASS signed in-place upgrade from version 1.0"
adb shell svc wifi enable
sleep 4
adb shell am start -W -n io.github.gansant75.derby/.MainActivity
for n in {1..8}; do
  sleep 3
  adb shell uiautomator dump /sdcard/guest.xml >/dev/null || continue
  adb exec-out cat /sdcard/guest.xml > "$RUNNER_TEMP/guest.xml"
  if grep -q 'Забронировать стол' "$RUNNER_TEMP/guest.xml" && grep -q 'Мои брони' "$RUNNER_TEMP/guest.xml"; then
    echo 'PASS Derby guest home rendered on Android 15'
    if grep -q '3.8.0' "$RUNNER_TEMP/guest.xml"; then echo 'PASS version control on Android 15'; fi
    exit 0
  fi
done
adb shell dumpsys activity activities | grep mResumedActivity || true
adb logcat -d -s AndroidRuntime:E | tail -25
grep -o -E 'text="[^"]{1,100}"' "$RUNNER_TEMP/guest.xml" | head -15 || true
exit 1
