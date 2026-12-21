import { describe, expect, it } from 'vitest';
import { packageZip, readZip, SKILL_CLIENTS, SKILL_FILES } from '@searchunveil/core';
import { deflateRaw } from '../../../../packages/core/src/test-support/zip-writer.ts';
import { projectArchive, unpackSkill } from './project-skill.ts';

async function release() {
  return Promise.all(
    SKILL_FILES.map(async (path) => {
      const bytes = new TextEncoder().encode(`SearchUnveil · ${path}`);
      return { name: `searchunveil/${path}`, bytes, deflated: await deflateRaw(bytes) };
    }),
  );
}

describe('project downloads', () => {
  it.each(SKILL_CLIENTS)('wraps the same verified files for $name', async (client) => {
    const files = await release();
    const checked = await unpackSkill(packageZip([...files].reverse()));
    const result = await readZip(projectArchive(client, checked));
    if (!result.ok) throw new Error('Unreadable project ZIP');
    expect(result.value.map((entry) => [entry.name, entry.bytes])).toEqual(
      files.map((f) => [`${client.folder}/skills/${f.name}`, f.bytes]),
    );
  });
  it('rejects an incomplete release, unexpected paths, stored entries and invalid checksums', async () => {
    const files = await release();
    const first = files[0];
    if (!first) throw new Error('Missing fixture');
    const rest = files.slice(1);
    await expect(unpackSkill(new Uint8Array())).rejects.toThrow('Invalid package');
    await expect(unpackSkill(packageZip(rest))).rejects.toThrow('Invalid package');
    await expect(
      unpackSkill(packageZip([{ ...first, name: 'searchunveil/other.txt' }, ...rest])),
    ).rejects.toThrow('layout');
    await expect(
      unpackSkill(packageZip([{ name: first.name, bytes: first.bytes }, ...rest])),
    ).rejects.toThrow('layout');
    const damaged = first.bytes.slice();
    damaged[0] = 0;
    await expect(unpackSkill(packageZip([{ ...first, bytes: damaged }, ...rest]))).rejects.toThrow(
      'Corrupt',
    );
  });
});
