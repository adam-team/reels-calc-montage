// Рендер в облаке Vercel Sandbox (проект reels-render на Vercel).
// node scripts/cloud-render.mjs <entry.tsx> <public-подпапка projects/xxx> <выходная папка> <id> [id …]
// Токен: ~/Projects/reels-render/.env.local (VERCEL_OIDC_TOKEN, живёт ~12 ч; обновляется сам через vercel env pull).
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {execSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';

import {execSync as ex} from 'node:child_process';
ex('node scripts/patch-remotion-vercel.mjs', {stdio: 'inherit'});
const {createSandbox, addBundleToSandbox, renderMediaOnVercel} = await import('@remotion/vercel');

const [entry, proj, outDir, ...ids] = process.argv.slice(2);
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, ...a);
const RR = path.join(os.homedir(), 'Projects/reels-render');
const envFile = path.join(RR, '.env.local');
const age = fs.existsSync(envFile) ? Date.now() - fs.statSync(envFile).mtimeMs : Infinity;
if (age > 10 * 3600e3) execSync('npx -y vercel@latest env pull .env.local --yes --global-config ~/.vercel-personal', {cwd: RR, stdio: 'inherit'});
for (const l of fs.readFileSync(envFile, 'utf8').split('\n')) {
  const m = l.match(/^([A-Z_]+)="?(.*?)"?$/); if (m) process.env[m[1]] = m[2];
}
const pj = JSON.parse(fs.readFileSync(path.join(RR, '.vercel/project.json'), 'utf8'));
process.env.VERCEL_PROJECT_ID = pj.projectId; process.env.VERCEL_TEAM_ID = pj.orgId;

// урезанная public: только шрифты, звуки и папка этого ролика
const work = path.resolve('out/cloud'); const REUSE = process.env.REUSE && fs.existsSync(path.join(work, 'bundle/index.html'));
if (!REUSE) fs.rmSync(work, {recursive: true, force: true});
const pub = path.join(work, 'public'); fs.mkdirSync(path.join(pub, 'projects'), {recursive: true});
if (!REUSE) for (const d of ['fonts', 'sfx']) if (fs.existsSync(path.resolve('public', d))) fs.cpSync(path.resolve('public', d), path.join(pub, d), {recursive: true});
if (!REUSE) fs.cpSync(path.resolve('public', proj), path.join(pub, proj), {recursive: true});
log('бандл…');
const bundleDir = REUSE ? path.join(work, 'bundle') : await bundle({entryPoint: path.resolve(entry), publicDir: pub, outDir: path.join(work, 'bundle')});
log('песочница…');
let sandbox;
for (const vcpus of [4]) {
  try { sandbox = await createSandbox({resources: {vcpus}, timeoutInMilliseconds: 40 * 60e3}); log('vCPU', vcpus); break; }
  catch (e) { log('песочница не создалась:', String(e.message).slice(0, 600)); throw e; }
}
try {
  { const c = await sandbox.runCommand({cmd: 'sh', args: ['-c', '[ "$(pwd)" = /vercel/sandbox ] || { sudo mkdir -p /vercel && sudo ln -sfn "$(pwd)" /vercel/sandbox; }; pwd; ls -la /vercel/']}); await c.wait(); log('cwd', (await c.stdout()).trim()); }
  log('загрузка бандла…');
  await addBundleToSandbox({sandbox, bundleDir: path.relative(process.cwd(), bundleDir)});
  for (const id of ids) {
    log('рендер', id);
    let last = -1;
    const {sandboxFilePath} = await renderMediaOnVercel({sandbox, compositionId: id, inputProps: {}, outputFile: `/tmp/${id}.mp4`, crf: 19, x264Preset: 'fast',
      onProgress: (p) => { const pr = Math.round((p.overallProgress ?? p.progress ?? 0) * 100); if (pr >= last + 10) { last = pr; log(id, pr + '%'); } }});
    const dst = path.resolve(outDir, `${id}.mp4`);
    await sandbox.downloadFile({path: sandboxFilePath}, {path: dst}, {mkdirRecursive: true});
    log('ГОТОВО', dst);
  }
} finally { await sandbox.stop(); log('песочница остановлена'); }
