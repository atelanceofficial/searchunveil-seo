import { mkdir, mkdtemp, readFile, readdir, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { run } from './cli.ts';
import { installSkill } from './install.ts';

const files = ['SKILL.md', 'scripts/searchunveil.mjs', 'references/visibility-check.md'];
const agents = [
  ['claude', '.claude'],
  ['cursor', '.cursor'],
  ['codex', '.agents'],
] as const;
let project: string;
let source: string;
const skill = (folder: string) => join(project, folder, 'skills', 'searchunveil');

beforeEach(async () => {
  const root = await mkdtemp(join(tmpdir(), 'searchunveil-install-'));
  project = join(root, 'example site');
  source = join(root, 'source');
  await mkdir(project);
  for (const file of [...files, 'private-report.md']) {
    const path = join(source, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, file);
  }
});

describe('project skill installation', () => {
  it.each(agents)('installs just the requested %s skill', async (id, folder) => {
    await installSkill(project, id, false, source);
    expect(await readdir(project)).toEqual([folder]);
    expect(await readdir(skill(folder))).not.toContain('private-report.md');
    for (const path of files) expect(await readFile(join(skill(folder), path), 'utf8')).toBe(path);
  });

  it('previews all destinations and permits an identical rerun', async () => {
    const preview = await installSkill(project, 'all', true, source);
    for (const [, folder] of agents) expect(preview).toContain(skill(folder));
    expect(await readdir(project)).toEqual([]);
    await installSkill(project, 'all', false, source);
    const repeat = await installSkill(project, 'all', false, source);
    expect(repeat.match(/Already installed/g)).toHaveLength(3);
  });

  it('preserves edits and checks every target before installing the first', async () => {
    await installSkill(project, 'codex', false, source);
    const edited = join(skill('.agents'), 'SKILL.md');
    await writeFile(edited, 'local changes');
    await expect(installSkill(project, 'all', false, source)).rejects.toThrow(
      'Existing skill differs',
    );
    expect(await readdir(project)).toEqual(['.agents']);
    expect(await readFile(edited, 'utf8')).toBe('local changes');
  });

  it('avoids linked agent directories', async () => {
    await symlink(source, join(project, '.cursor'), 'junction');
    await expect(installSkill(project, 'cursor', false, source)).rejects.toThrow(
      'regular directory',
    );
    expect(await readdir(source)).not.toContain('skills');
  });

  it('requires a project, agent and complete distribution', async () => {
    const io = { out: () => undefined, now: () => new Date() };
    await expect(run(['install'], io)).rejects.toThrow('--project is required');
    await expect(run(['review', 'https://example.com', '--dry-run'], io)).rejects.toThrow(
      'Unknown option',
    );
    await expect(run(['install', '--project', project], io)).rejects.toThrow('--agent is required');
    await expect(installSkill(project, 'other', false, source)).rejects.toThrow('Choose --agent');
    await expect(installSkill(skill('missing'), 'codex', false, source)).rejects.toThrow(
      'existing project',
    );
    await expect(installSkill(project, 'claude', false, project)).rejects.toThrow(
      'Incomplete skill',
    );
    expect(await readdir(project)).toEqual([]);
  });
});
