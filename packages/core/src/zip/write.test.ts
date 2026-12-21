import { describe, expect, it } from 'vitest';
import { deflateRaw } from '../test-support/zip-writer.ts';
import { readZip } from './read.ts';
import { packageZip } from './write.ts';

const sample = new TextEncoder().encode('SearchUnveil · İade süresi · مثال');
describe('release ZIP writer', () => {
  it('round-trips stored and precompressed files with stable timestamps and contents', async () => {
    const files = [
      { name: '.agents/skills/searchunveil/SKILL.md', bytes: sample },
      { name: 'example/other.mjs', bytes: sample, deflated: await deflateRaw(sample) },
      { name: 'empty.txt', bytes: new Uint8Array() },
    ];
    const first = packageZip(files);
    expect(packageZip(files)).toEqual(first);
    const actual = await readZip(first);
    if (!actual.ok) throw new Error('Could not open test ZIP');
    expect(actual.value.map(({ name, bytes }) => ({ name, bytes }))).toEqual(
      files.map(({ name, bytes }) => ({ name, bytes })),
    );
  });

  it('rejects empty packages and conflicting names including case-only differences', () => {
    expect(() => packageZip([])).toThrow('file count');
    expect(() => packageZip(['A.txt', 'a.TXT'].map((name) => ({ name, bytes: sample })))).toThrow(
      'path',
    );
  });

  it.each([
    '',
    'a//b',
    '../other',
    'x/..',
    './test',
    'folder/',
    'test\\\\child',
    '/root/file',
    'C:/path',
    'a\\0b',
  ])('rejects invalid ZIP path %j', (name) => {
    expect(() => packageZip([{ name, bytes: sample }])).toThrow('path');
  });
});
