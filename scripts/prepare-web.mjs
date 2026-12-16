import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const webDir = path.join(root, 'www');
const excluded = new Set([
  '.git',
  '.github',
  '.vercel',
  'node_modules',
  'android',
  'ios',
  'www',
  'scripts',
  'package.json',
  'package-lock.json',
  'npm-shrinkwrap.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'capacitor.config.ts',
  'README.md'
]);

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

const entries = await readdir(root, { withFileTypes: true });
for (const entry of entries) {
  if (excluded.has(entry.name) || entry.name.startsWith('.')) continue;
  await cp(
    path.join(root, entry.name),
    path.join(webDir, entry.name),
    { recursive: true }
  );
}

console.log('Website files copied into www/ for the Android app.');
