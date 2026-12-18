import { lstat, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { InputError } from './errors.ts';

const CLIENTS = [
  { id: 'claude', name: 'Claude Code', folder: '.claude', prompt: '/searchunveil' },
  { id: 'cursor', name: 'Cursor', folder: '.cursor', prompt: '/searchunveil' },
  { id: 'codex', name: 'Codex', folder: '.agents', prompt: '$searchunveil' },
] as const;

// Only install the shipping files. Never copy reports or other files from a working skill.
export const BUNDLE_FILES = [
  'scripts/searchunveil.mjs',
  'references/visibility-check.md',
  'SKILL.md',
] as const;
const SOURCE = dirname(dirname(fileURLToPath(import.meta.url)));

async function entry(path: string) {
  try {
    return await lstat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

async function readBundle(source: string) {
  return Promise.all(
    BUNDLE_FILES.map(async (name) => {
      const path = join(source, name);
      if (!(await checkPath(source, dirname(name))) || !(await entry(path))?.isFile())
        throw new InputError('Incomplete skill. Run npm run build:skill or extract the full ZIP.');
      return { name, data: await readFile(path) };
    }),
  );
}

/** Reject links and files in the installation path, including the agent's own directory. */
async function checkPath(root: string, relative: string): Promise<boolean> {
  let path = root;
  for (const part of relative.split('/')) {
    path = join(path, part);
    const info = await entry(path);
    if (info === undefined) return false;
    if (!info.isDirectory()) throw new InputError(`Expected a regular directory at ${path}.`);
  }
  return true;
}

/** Preflight all destinations before writing. Reinstalling an identical copy is a no-op. */
export async function installSkill(
  project: string,
  agent: string,
  dryRun: boolean,
  source = SOURCE,
): Promise<string> {
  const clients = CLIENTS.filter(({ id }) => agent === 'all' || agent === id);
  if (clients.length === 0) throw new InputError('Choose --agent claude, cursor, codex or all.');
  const root = await realpath(project).catch(() => undefined);
  if (root === undefined || !(await entry(root))?.isDirectory())
    throw new InputError(`Choose an existing project folder with --project. Received ${project}`);

  const files = await readBundle(source);
  const targets = [];
  for (const client of clients) {
    const relative = `${client.folder}/skills/searchunveil`;
    const directory = join(root, relative);
    const existing = await checkPath(root, relative);
    if (existing) {
      for (const { name, data } of files) {
        const path = join(directory, name);
        if (
          !(await checkPath(directory, dirname(name))) ||
          !(await entry(path))?.isFile() ||
          !(await readFile(path)).equals(data)
        )
          throw new InputError(
            `Existing skill differs at ${directory}. Move it aside to keep your changes, then retry.`,
          );
      }
    }
    targets.push({ client, directory, existing });
  }

  const lines = [];
  for (const { client, directory, existing } of targets) {
    if (!existing && !dryRun) {
      await mkdir(dirname(directory), { recursive: true });
      await mkdir(directory);
      // Write SKILL.md last, once the executable and its reference are in place.
      for (const { name, data } of files) {
        const path = join(directory, name);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, data, { flag: 'wx' });
      }
    }
    const state = existing ? 'Already installed' : dryRun ? 'Would install' : 'Installed';
    lines.push(`${state} for ${client.name} in ${directory} (${client.prompt})`);
  }
  return lines.join('\n');
}
