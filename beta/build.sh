set -euo pipefail
test ! -d android
npm ci
npm install --no-save --package-lock=false --ignore-scripts react@19.2.3 react-dom@19.2.3 esbuild@0.25.12 puppeteer-core@24.16.0
rm -f capacitor.config.ts
echo '{"appId":"com.alignwithenjy.app.lab","appName":"Enjy Lab","webDir":"www","android":{"allowMixedContent":false}}' > capacitor.config.json
mkdir -p www out
cp beta/index.html www/index.html
cp source/components/auth-guard.tsx beta/guard.tsx
cp source/lib/biometric.ts beta/biometric.ts
node beta/bundle.cjs
echo 'window.stage=1' > www/stage.js
# Only local assets are served. Exclude unrelated web files.
mkdir -p beta-web
cp source/public/images/trainer/enjy-hero.jpg beta-web/enjy.jpg
cp www/{index.html,app.js,stage.js} beta-web/
sed -i 's/"www"/"beta-web"/' capacitor.config.json
echo 'window.stage=8' > beta-web/stage.js
CHROME_BIN="$(command -v google-chrome)" node beta/ui-smoke.mjs
npx --no-install cap add android
python3 beta/manifest.py
cd android
chmod +x gradlew
tools=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
for v in 8; do
  sed -i -E "s/versionName \"[^\"]+\"/versionName \"1.6.0\"/" app/build.gradle
  code=$((GITHUB_RUN_NUMBER * 2 + v))
  sed -i -E "s/versionCode [0-9]+/versionCode $code/" app/build.gradle
  echo "window.stage=$v" > ../beta-web/stage.js
  (cd .. && npx --no-install cap copy android)
  ./gradlew assembleRelease --stacktrace
  apk=../out/EnjyBeta-$v.apk
  cp app/build/outputs/apk/release/app-release-unsigned.apk "$apk"
  "$tools/aapt" dump badging "$apk" > ../out/badging
  grep -F "package: name='com.alignwithenjy.app.lab' versionCode='$code'" ../out/badging
  if grep -q 'android.permission.INTERNET' ../out/badging; then exit 1; fi
  grep -q 'android.permission.USE_BIOMETRIC' ../out/badging
done
