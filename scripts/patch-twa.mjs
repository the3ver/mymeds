// Applies MyMeds' native additions to the Android project that `bubblewrap update`
// generates (CI: .github/workflows/build-twa.yml, run from the repo root after it).
// - android/src/**: Java sources copied over the generated ones (same package path)
// - AndroidManifest.xml: permissions the generated manifest lacks
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const PERMISSIONS = ['android.permission.POST_NOTIFICATIONS'];

/**
 * Adds missing <uses-permission> entries right after the <manifest> tag. Idempotent.
 * @param {string} xml
 * @returns {string}
 */
export function patchManifest(xml) {
  const missing = PERMISSIONS.filter((p) => !xml.includes(`"${p}"`));
  if (missing.length === 0) return xml;
  const lines = missing.map((p) => `\n    <uses-permission android:name="${p}"/>`).join('');
  return xml.replace(/(<manifest[^>]*>)/, `$1${lines}`);
}

function copyTree(from, to) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      copyTree(src, dest);
    } else {
      fs.copyFileSync(src, dest);
      console.log(`patch-twa: ${path.relative(ROOT, dest)}`);
    }
  }
}

export function patchProject(projectDir = ROOT) {
  const manifestPath = path.join(projectDir, 'app/src/main/AndroidManifest.xml');
  const xml = fs.readFileSync(manifestPath, 'utf8');
  fs.writeFileSync(manifestPath, patchManifest(xml), 'utf8');
  copyTree(path.join(ROOT, 'android/src'), path.join(projectDir, 'app/src/main/java'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  patchProject();
}
