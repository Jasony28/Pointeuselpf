// Appelé par la compilation GitHub après « npx cap add android » (voir .github/workflows/android.yml).
// Ajoute à l'appli Android la notification et le widget du pointage en cours (sources : scripts/android-pointage/).
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scripts = dirname(fileURLToPath(import.meta.url));
const main = join(scripts, '..', 'android', 'app', 'src', 'main');
const { appId } = JSON.parse(readFileSync(join(scripts, '..', 'capacitor.config.json'), 'utf8'));

cpSync(join(scripts, 'android-pointage', 'java'), join(main, 'java', ...appId.split('.')), { recursive: true });
cpSync(join(scripts, 'android-pointage', 'res'), join(main, 'res'), { recursive: true });

const file = join(main, 'AndroidManifest.xml');
let manifest = readFileSync(file, 'utf8');
if (!manifest.includes('PointageRecepteur')) {
    const permissions = ['POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED', 'ACCESS_NETWORK_STATE']
        .map(p => `    <uses-permission android:name="android.permission.${p}" />\n`).join('');
    const composants = `
        <receiver android:name=".PointageRecepteur" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
        <receiver android:name=".PointageWidget" android:exported="false" android:label="@string/pointage_widget_nom">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/pointage_widget_info" />
        </receiver>
        <service android:name=".PointageEnvoi" android:exported="false" android:permission="android.permission.BIND_JOB_SERVICE" />
    `;
    manifest = manifest.replace('</application>', `${composants}</application>`).replace('</manifest>', `${permissions}</manifest>`);
    writeFileSync(file, manifest);
}
console.log('Notification et widget du pointage ajoutés :', file);
