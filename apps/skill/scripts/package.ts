/**
 * Puts the skill together for a marketplace: SKILL.md and its references next to the bundled
 * command line in dist/searchunveil, then a ZIP of that folder.
 *
 * The marketplace takes text files only: at most 5 MB zipped, 200 files besides SKILL.md and
 * 6 million characters. The build fails rather than make a package it would refuse. The ZIP is
 * then read back with the engine's own reader, to be sure it opens.
 *
 * Usage: node scripts/package.ts (after `vite build`)
 */
import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import { packageZip, readZip } from '@searchunveil/core';
import { BUNDLE_FILES } from '../src/install.ts';
import { hasInvisible } from './invisible.ts';

export const PACKAGE_LIMITS = Object.freeze({
  zipBytes: 5 * 1024 * 1024,
  otherFiles: 200,
  characters: 6_000_000,
});

const TEXT_FILE = /\.(?:md|mjs|js|json|txt)$/;
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SOURCE = join(ROOT, 'skill');
const OUT = join(ROOT, 'dist', 'searchunveil');
const ZIP = join(ROOT, 'dist', 'searchunveil-skill.zip');

// The web app embeds this archive. Never distribute extra files from an earlier build or
// reports a developer happened to save next to the CLI.
const paths = [...BUNDLE_FILES].sort();
for (const path of paths) {
  if (!path.startsWith('scripts/')) await cp(join(SOURCE, path), join(OUT, path));
}
const problems: string[] = [];
let characters = 0;
const entries: { name: string; data: Uint8Array }[] = [];
for (const path of paths) {
  if (!TEXT_FILE.test(path)) problems.push(`Not a text file: ${path}`);
  const data = await readFile(join(OUT, path));
  const text = data.toString('utf8');
  characters += text.length;
  if (hasInvisible(text)) problems.push(`Invisible or control characters in ${path}`);
  entries.push({ name: `searchunveil/${path}`, data });
}
const others = paths.filter((path) => !path.endsWith('SKILL.md')).length;
if (others > PACKAGE_LIMITS.otherFiles) problems.push(`${others} files besides SKILL.md`);
if (characters > PACKAGE_LIMITS.characters) problems.push(`${characters} characters`);
const zip = packageZip(
  entries.map(({ name, data }) => ({
    name,
    bytes: data,
    deflated: deflateRawSync(data, { level: 9 }),
  })),
);
if (zip.length > PACKAGE_LIMITS.zipBytes) problems.push(`The ZIP is ${zip.length} bytes`);

const reread = await readZip(new Uint8Array(zip));
if (!reread.ok || reread.value.length !== entries.length)
  problems.push('The ZIP does not read back.');

if (problems.length > 0) {
  process.stderr.write(
    `The skill package breaks the marketplace's limits:\n- ${problems.join('\n- ')}\n`,
  );
  process.exit(1);
}
await writeFile(ZIP, zip);
process.stdout.write(
  `Skill package: ${ZIP}\n${entries.length} files, ${characters.toLocaleString('en')} characters, ` +
    `${(zip.length / 1024).toFixed(0)} KB zipped.\n`,
);
