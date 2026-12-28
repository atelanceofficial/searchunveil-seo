import { randomBytes } from 'node:crypto';
import { mkdtemp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hashLicenseKey, newLicenseKey, newSubscriberId } from './keys.ts';
import {
  isEncryptedStore,
  newStoreKey,
  StoreCipher,
  storeCipherFrom,
  type EncryptedStore,
} from './store-cipher.ts';
import { convertStore, FileStore, storeFileState, type Subscriber } from './store.ts';

const NOW = () => new Date('2026-12-28T10:00:00Z');
const NOTE = 'Ayşe Yılmaz, ayse@example.com, ödeme 14 Aralık';

const subscriber = (): Subscriber => ({
  id: newSubscriberId(),
  keyHash: hashLicenseKey(newLicenseKey()),
  subscription: { kind: 'plan', plan: 'pro' },
  active: true,
  createdAt: '2026-12-28T10:00:00.000Z',
  note: NOTE,
});

async function storePath(): Promise<string> {
  return join(await mkdtemp(join(tmpdir(), 'searchunveil-cipher-')), 'store.json');
}

const read = async (path: string) => JSON.parse(await readFile(path, 'utf8')) as EncryptedStore;

/** `text` with one bit of its first byte turned. */
function turned(text: string): string {
  const bytes = Buffer.from(text, 'base64');
  bytes[0] = (bytes[0] ?? 0) ^ 1;
  return bytes.toString('base64');
}

describe('StoreCipher', () => {
  it('gives back what it encrypted, and never the same file twice', () => {
    const cipher = new StoreCipher(newStoreKey());
    const files = [NOTE, NOTE, '', 'x'.repeat(5000)].map((text) => cipher.encrypt(text));
    expect(files.map((file) => cipher.decrypt(file).trimEnd())).toEqual([
      NOTE,
      NOTE,
      '',
      'x'.repeat(5000),
    ]);
    expect(files[0]?.data).not.toBe(files[1]?.data);
    expect(files[0]?.nonce).not.toBe(files[1]?.nonce);
    expect(files.every(isEncryptedStore)).toBe(true);
  });

  it('refuses a file changed anywhere', () => {
    const cipher = new StoreCipher(newStoreKey());
    const file = cipher.encrypt(NOTE);
    for (const changed of [
      { ...file, data: turned(file.data) },
      { ...file, tag: turned(file.tag) },
      { ...file, nonce: turned(file.nonce) },
      // A shorter proof would be easier to guess.
      { ...file, tag: Buffer.from(file.tag, 'base64').subarray(0, 4).toString('base64') },
      { ...file, data: '' },
    ]) {
      expect(() => cipher.decrypt(changed)).toThrow('changed or damaged');
    }
  });

  it('refuses another key, and says which one it needs without giving any away', () => {
    const [mine, other] = [newStoreKey(), newStoreKey()];
    const file = new StoreCipher(mine).encrypt(NOTE);
    expect(() => new StoreCipher(other).decrypt(file)).toThrow(`another key (${file.key})`);
    // The right name on the wrong key is caught by the proof.
    const theirs = new StoreCipher(other);
    expect(() => theirs.decrypt({ ...file, key: theirs.current })).toThrow('changed or damaged');
    expect(JSON.stringify(file)).not.toContain(mine);
    expect(mine).not.toContain(file.key);
  });

  it('takes a key as base64, base64url or hexadecimal, and names a bad one without repeating it', () => {
    const bytes = randomBytes(32);
    const forms = [bytes.toString('base64'), bytes.toString('base64url'), bytes.toString('hex')];
    expect(new Set(forms.map((form) => new StoreCipher(form).current)).size).toBe(1);
    const weak = Buffer.alloc(32, 'secret').toString('base64');
    for (const bad of ['', 'password', 'a'.repeat(43), weak, `${forms[2] ?? ''}00`]) {
      let message = '';
      try {
        new StoreCipher(bad);
      } catch (error) {
        message = String(error);
      }
      expect(message, bad).toContain('VISIBILITY_STORE_KEY');
      if (bad !== '') expect(message).not.toContain(bad);
    }
  });
});

describe('storeCipherFrom', () => {
  it('needs a key, unless a readable store was asked for', () => {
    expect(storeCipherFrom({})).toBeUndefined();
    expect(storeCipherFrom({ VISIBILITY_STORE_KEY: ' ' })).toBeUndefined();
    expect(storeCipherFrom({ VISIBILITY_STORE_PLAIN: '1' })).toBeNull();
    const key = newStoreKey();
    const both = { VISIBILITY_STORE_KEY: key, VISIBILITY_STORE_PLAIN: '1' };
    expect(storeCipherFrom(both)?.current).toBe(new StoreCipher(key).current);
    expect(() => storeCipherFrom({ VISIBILITY_STORE_OLD_KEYS: key })).toThrow('needs');
  });
});

describe('an encrypted FileStore', () => {
  it('leaves nothing readable on the disk, and works as before', async () => {
    const path = await storePath();
    const cipher = new StoreCipher(newStoreKey());
    const store = await FileStore.open(path, NOW, cipher);
    const one = subscriber();
    await store.saveSubscriber(one);
    await store.addSpend('2026-12-28', 0.0123);
    const text = await readFile(path, 'utf8');
    for (const secret of [one.id, one.keyHash, 'Ayşe', 'example.com', 'pro', '2026-12-28']) {
      expect(text).not.toContain(secret);
    }
    expect((await stat(path)).mode & 0o777).toBe(0o600);
    expect(await readdir(join(path, '..'))).toEqual(['store.json']);

    const again = await FileStore.open(path, NOW, cipher);
    expect(await again.subscribers()).toEqual([one]);
    expect((await again.day('2026-12-28')).spend).toBe(0.0123);
    // What another process writes is read, encrypted too.
    await again.saveSubscriber({ ...one, active: false });
    expect((await store.subscribers())[0]?.active).toBe(false);
  });

  it('hides how many subscribers it holds', async () => {
    const path = await storePath();
    const store = await FileStore.open(path, NOW, new StoreCipher(newStoreKey()));
    await store.saveSubscriber(subscriber());
    const size = (await stat(path)).size;
    await store.saveSubscriber(subscriber());
    expect((await stat(path)).size).toBe(size);
  });

  it('never overwrites a store it can’t read', async () => {
    const path = await storePath();
    const cipher = new StoreCipher(newStoreKey());
    const store = await FileStore.open(path, NOW, cipher);
    await store.saveSubscriber(subscriber());
    const before = await readFile(path, 'utf8');
    await expect(FileStore.open(path, NOW)).rejects.toThrow('Set VISIBILITY_STORE_KEY');
    await expect(FileStore.open(path, NOW, new StoreCipher(newStoreKey()))).rejects.toThrow(
      'another key',
    );
    expect(await readFile(path, 'utf8')).toBe(before);
    // Changed behind a running server: it stops counting rather than start again from nothing.
    const file = await read(path);
    await writeFile(path, JSON.stringify({ ...file, data: turned(file.data) }));
    await expect(store.saveSubscriber(subscriber())).rejects.toThrow('changed or damaged');
    expect((await read(path)).data).toBe(turned(file.data));
  });

  it('refuses a readable file put in its place', async () => {
    const path = await storePath();
    const plain = await FileStore.open(path, NOW);
    await plain.saveSubscriber(subscriber());
    await expect(FileStore.open(path, NOW, new StoreCipher(newStoreKey()))).rejects.toThrow(
      'not encrypted yet',
    );
  });

  it('encrypts an existing store and makes it readable again, losing nothing', async () => {
    const path = await storePath();
    const plain = await FileStore.open(path, NOW);
    const people = [subscriber(), subscriber(), subscriber()];
    for (const person of people) await plain.saveSubscriber(person);
    await plain.addSpend('2026-12-28', 1.5);
    const before = JSON.parse(await readFile(path, 'utf8')) as unknown;
    expect(await storeFileState(path)).toEqual({ kind: 'readable' });

    const cipher = new StoreCipher(newStoreKey());
    expect(await convertStore(path, null, cipher)).toEqual({ subscribers: 3 });
    expect(await storeFileState(path)).toEqual({ kind: 'encrypted', key: cipher.current });
    expect(await (await FileStore.open(path, NOW, cipher)).subscribers()).toEqual(people);
    // Twice is refused, not encrypted twice.
    await expect(convertStore(path, null, cipher)).rejects.toThrow('is encrypted');

    expect(await convertStore(path, cipher, null)).toEqual({ subscribers: 3 });
    expect(JSON.parse(await readFile(path, 'utf8'))).toEqual(before);
    await expect(convertStore(`${path}.none`, null, cipher)).rejects.toThrow('ENOENT');
    expect(await storeFileState(`${path}.none`)).toEqual({ kind: 'missing' });
  });

  it('changes keys: the old one reads, the new one writes, and then the old one can go', async () => {
    const path = await storePath();
    const [first, second] = [newStoreKey(), newStoreKey()];
    const one = subscriber();
    await (await FileStore.open(path, NOW, new StoreCipher(first))).saveSubscriber(one);
    const both = new StoreCipher(second, [first]);
    expect(await (await FileStore.open(path, NOW, both)).subscribers()).toEqual([one]);
    expect(await storeFileState(path)).toEqual({ kind: 'encrypted', key: both.current });
    const only = await FileStore.open(path, NOW, new StoreCipher(second));
    expect(await only.subscribers()).toEqual([one]);
  });
});
