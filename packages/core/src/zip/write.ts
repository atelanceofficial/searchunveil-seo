import { crc32 } from './crc32.ts';

/** Small archives with known names and a fixed timestamp. CLI builds supply raw
 * deflate. The browser can reuse a packed entry without a compression library. */
export interface PackageFile {
  readonly name: string;
  readonly bytes: Uint8Array;
  readonly deflated?: Uint8Array;
}

function header(size: number, signature: number) {
  const view = new DataView(new ArrayBuffer(size));
  view.setUint32(0, signature, true);
  return view;
}

export function packageZip(files: readonly PackageFile[]): Uint8Array<ArrayBuffer> {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  let directorySize = 0;
  const names = new Set<string>();
  const encoder = new TextEncoder();
  if (!files.length || files.length >= 65535) throw new RangeError('Invalid file count.');
  for (const file of files) {
    const name = encoder.encode(file.name);
    if (
      name.length > 65535 ||
      names.has(file.name.toLowerCase()) ||
      !file.name.split('/').every((part) => /^[\w.-]+$/.test(part) && part !== '.' && part !== '..')
    ) {
      throw new Error('Invalid package path.');
    }
    names.add(file.name.toLowerCase());
    const data = file.deflated ?? file.bytes;
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(8, file.deflated ? 8 : 0, true);
    local.setUint16(12, 0x21, true);
    local.setUint32(14, crc32(file.bytes), true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, file.bytes.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const entry = header(46, 0x02014b50);
    entry.setUint16(4, 0x0314, true);
    new Uint8Array(entry.buffer).set(new Uint8Array(local.buffer, 4), 6);
    entry.setUint32(38, 0o100644 << 16, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), name);
    offset += 30 + name.length + data.length;
    directorySize += 46 + name.length;
    if (offset + directorySize + 22 >= 0xffffffff || file.bytes.length >= 0xffffffff)
      throw new RangeError('Package too large.');
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  const archive = new Uint8Array(offset + directorySize + 22);
  let cursor = 0;
  for (const part of [...parts, ...central, new Uint8Array(end.buffer)]) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  return archive;
}
