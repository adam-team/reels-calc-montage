// Vercel Sandbox с осени 2026 на Ubuntu (apt), а @remotion/vercel ≤4.0.548 ставит пакеты через dnf (Amazon Linux).
// Заплатка: системные пакеты через apt-get, glibc-патч компоновщика пропускаем (в Ubuntu glibc новее 2.35). Повторный запуск безопасен.
import fs from 'node:fs';
const f = 'node_modules/@remotion/vercel/dist/esm/index.mjs';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('/*ubuntu-patch*/')) {
  if (!s.includes('/*mkdir-patch*/')) { s = s.replace('await sandbox.mkDir(sandboxPath);', '/*mkdir-patch*/'); fs.writeFileSync(f, s); console.log('mkdir пропатчен'); }
  else console.log('уже пропатчено');
  process.exit(0);
}
const a = s.indexOf('const sysInstallCmd = await sandbox.runCommand({');
const b = s.indexOf('detached: true', a);
const APT = `/*ubuntu-patch*/const sysInstallCmd = await sandbox.runCommand({
    cmd: "sudo",
    args: ["sh", "-c", "export DEBIAN_FRONTEND=noninteractive; apt-get update -q && for p in libnss3 libatk1.0-0t64:libatk1.0-0 libatk-bridge2.0-0t64:libatk-bridge2.0-0 libcups2t64:libcups2 libdrm2 libxcomposite1 libxdamage1 libxrandr2 libgbm1 libasound2t64:libasound2 libpango-1.0-0 libgtk-3-0t64:libgtk-3-0 libxkbcommon0 libxfixes3 fonts-noto-color-emoji patchelf zstd binutils; do ok=0; for q in $(echo $p | tr ':' ' '); do apt-get install -y -q --no-install-recommends $q && ok=1 && break; done; [ $ok = 1 ] || echo MISSING $p; done"],
    `;
s = s.slice(0, a) + APT + s.slice(b);
s = s.replace('await sandbox.mkDir(sandboxPath);', '/*mkdir-patch*/');
s = s.replace('await patchCompositor({ sandbox });', '/* patchCompositor не нужен на Ubuntu */');
fs.writeFileSync(f, s);
console.log('пропатчено');
