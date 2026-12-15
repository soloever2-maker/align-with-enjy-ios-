set -euo pipefail
test ! -d android
npm ci
npm install --no-save --package-lock=false --ignore-scripts react@19.2.3 react-dom@19.2.3 esbuild@0.25.12
rm -f capacitor.config.ts
echo '{"appId":"com.alignwithenjy.app.beta","appName":"Enjy Beta","webDir":"www","android":{"allowMixedContent":false}}' > capacitor.config.json
mkdir -p www out
cp beta/index.html www/index.html
cp source/components/auth-guard.tsx beta/guard.tsx
cp source/lib/biometric.ts beta/biometric.ts
node beta/bundle.cjs
echo 'window.stage=1' > www/stage.js
# Only local assets are served. Exclude unrelated web files.
mkdir -p beta-web
cp www/{index.html,app.js,stage.js} beta-web/
sed -i 's/"www"/"beta-web"/' capacitor.config.json
npx --no-install cap add android
python3 beta/manifest.py
cd android
chmod +x gradlew
tools=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
for v in 1 2; do
  sed -i -E "s/versionCode [0-9]+/versionCode $v/" app/build.gradle
  echo "window.stage=$v" > ../beta-web/stage.js
  (cd .. && npx --no-install cap copy android)
  ./gradlew assembleDebug --stacktrace
  apk=../out/EnjyBeta-$v.apk
  cp app/build/outputs/apk/debug/app-debug.apk "$apk"
  "$tools/aapt" dump badging "$apk" > ../out/badging
  grep -F "package: name='com.alignwithenjy.app.beta' versionCode='$v'" ../out/badging
  if grep -q 'android.permission.INTERNET' ../out/badging; then exit 1; fi
  grep -q 'android.permission.USE_BIOMETRIC' ../out/badging
  "$tools/apksigner" verify --print-certs "$apk" | grep 'certificate SHA-256' > ../out/cert-$v
  sha256sum "$apk"
done
diff ../out/cert-1 ../out/cert-2
