import {
  extractEntry,
  openZip,
  packageZip,
  SKILL_FILES,
  type SKILL_CLIENTS,
} from '@searchunveil/core';

export type Client = (typeof SKILL_CLIENTS)[number];
type FileName = (typeof SKILL_FILES)[number];
export interface SkillFile {
  readonly path: FileName;
  readonly bytes: Uint8Array;
  readonly deflated: Uint8Array;
}

/** Only our own fixed-layout ZIP is accepted. Check each file against the CLI
 * allowlist and verify decompression and CRC before offering a folder write. */
export async function unpackSkill(bytes: Uint8Array): Promise<SkillFile[]> {
  const archive = await openZip(bytes);
  if (!archive.ok || archive.value.entries.length !== SKILL_FILES.length)
    throw new Error('Invalid package.');
  const files: SkillFile[] = [];
  for (const path of SKILL_FILES) {
    const name = 'searchunveil/' + path;
    const entry = archive.value.entries.find((item) => item.name === name);
    if (
      entry?.method !== 8 ||
      entry.flags !== 0x0800 ||
      entry.localOffset + 30 + name.length + entry.compressedSize !== entry.end
    )
      throw new Error('Unexpected package layout.');
    const data = await extractEntry(bytes, entry);
    if (!data.ok || !data.value.length) throw new Error('Corrupt skill file.');
    files.push({
      path,
      bytes: data.value,
      deflated: bytes.subarray(entry.end - entry.compressedSize, entry.end),
    });
  }
  return files;
}

/** Reuse compressed data from the release. This keeps all three downloads
 * in a single copy of the skill and works offline with connect-src 'none'. */
export function projectArchive(client: Client, files: readonly SkillFile[]) {
  return packageZip(
    files.map(({ path, bytes, deflated }) => ({
      name: client.folder + '/skills/searchunveil/' + path,
      bytes,
      deflated,
    })),
  );
}

export type InstallResult = 'installed' | 'existing' | 'conflict';

async function lookup<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'NotFoundError') return null;
    throw error;
  }
}
async function sameFile(file: FileSystemFileHandle, bytes: Uint8Array) {
  const disk = await file.getFile();
  if (disk.size !== bytes.length) return false;
  const data = new Uint8Array(await disk.arrayBuffer());
  return bytes.every((byte, i) => data[i] === byte);
}
async function parentFor(root: FileSystemDirectoryHandle, path: FileName, create: boolean) {
  const slash = path.indexOf('/');
  const dir = slash < 0 ? root : await root.getDirectoryHandle(path.slice(0, slash), { create });
  return { dir, name: path.slice(slash + 1) };
}

/** Never replace a previous installation or touch project files. Write the
 * discovery file last so an interrupted installation isn't offered as usable. */
export async function addToProject(
  project: FileSystemDirectoryHandle,
  client: Client,
  files: readonly SkillFile[],
): Promise<InstallResult> {
  if (files.length !== SKILL_FILES.length || files.some((file, i) => file.path !== SKILL_FILES[i]))
    throw new Error('Incomplete package.');
  const base = await project.getDirectoryHandle(client.folder, { create: true });
  const skills = await base.getDirectoryHandle('skills', { create: true });
  const existing = await lookup(() => skills.getDirectoryHandle('searchunveil'));
  if (existing) {
    for (const file of files) {
      const handle = await lookup(async () => {
        const { dir, name } = await parentFor(existing, file.path, false);
        return dir.getFileHandle(name);
      });
      if (!handle || !(await sameFile(handle, file.bytes))) return 'conflict';
    }
    return 'existing';
  }
  const root = await skills.getDirectoryHandle('searchunveil', { create: true });
  const cleanup: (() => Promise<void>)[] = [];
  try {
    for (const file of files) {
      const { dir, name } = await parentFor(root, file.path, true);
      if (await lookup(() => dir.getFileHandle(name))) throw new Error('File already exists.');
      const handle = await dir.getFileHandle(name, { create: true });
      if ((await handle.getFile()).size !== 0) throw new Error('File changed.');
      cleanup.push(async () => {
        if ((await handle.getFile()).size === 0 || (await sameFile(handle, file.bytes)))
          await dir.removeEntry(name);
      });
      const writer = await handle.createWritable();
      try {
        await writer.write(new Uint8Array(file.bytes));
        await writer.close();
      } catch (error) {
        await writer.abort().catch(() => undefined);
        throw error;
      }
      if (!(await sameFile(handle, file.bytes))) throw new Error('Incomplete write.');
    }
    return 'installed';
  } catch (error) {
    // Nonrecursive clean-up only. A newly added user file must survive.
    for (const undo of cleanup.reverse()) await undo().catch(() => undefined);
    for (const child of ['scripts', 'references'])
      await root.removeEntry(child).catch(() => undefined);
    await skills.removeEntry('searchunveil').catch(() => undefined);
    throw error;
  }
}
