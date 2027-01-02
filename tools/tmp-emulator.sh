set -euo pipefail
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
export ANDROID_AVD_HOME="$HOME/avd"; mkdir -p "$ANDROID_AVD_HOME"
IMG="system-images;android-$API;google_apis;x86_64"
yes | sdkmanager "$IMG" emulator platform-tools >/dev/null || true
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_6 --force >/dev/null
emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >/tmp/emu.log 2>&1 &
EMU=$!
timeout 240 adb wait-for-device || { echo EMULATOR_DID_NOT_START; tail -40 /tmp/emu.log; exit 1; }
for i in $(seq 1 180); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 5; done
sleep 30
pip install -q pillow
PKG=io.github.abdurahmanhanifff.hidaya.test
shot() {
  adb shell am force-stop $PKG
  adb shell am start -W -n $PKG/io.github.abdurahmanhanifff.hidaya.MainActivity >/dev/null
  sleep 20
  adb exec-out screencap -p > /tmp/$1.png
  python3 - "$1" <<'PY'
import sys,io,base64
from PIL import Image
n=sys.argv[1]; im=Image.open(f'/tmp/{n}.png').convert('RGB'); w,h=im.size
print('PIXELS',n,(w,h),' '.join('y%d=#%02x%02x%02x'%((y,)+im.getpixel((w//2-150,y))) for y in (2,20,40,60,90,130,200)))
c=im.crop((0,0,w,520)); c=c.resize((360,int(520*360/w)))
b=io.BytesIO(); c.convert('P',palette=Image.ADAPTIVE,colors=48).save(b,'PNG',optimize=True)
print('IMG',n,base64.b64encode(b.getvalue()).decode())
PY
}
adb shell cmd overlay enable-exclusive --category com.android.internal.display.cutout.emulation.tall || true
sleep 20
for v in main fix; do
  adb uninstall $PKG >/dev/null 2>&1 || true
  adb install -r -g /tmp/$v.apk
  for night in no; do
    adb shell cmd uimode night $night || true
    shot "api${API}-$v-night_$night"
  done
done
echo "FOCUS $(adb shell dumpsys window | grep -m1 mCurrentFocus)"
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime: .*hidaya" | head -20 || true
kill $EMU
