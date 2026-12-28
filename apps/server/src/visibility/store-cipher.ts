import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createSecretKey,
  randomBytes,
  type KeyObject,
} from 'node:crypto';

/**
 * Encrypts the subscriber store's file, so that a copy of it, from a backup, a disk or a shared
 * folder, says nothing without the key.
 *
 * AES-256-GCM, from the OpenSSL that Node.js carries, also proves that nobody changed the file: a
 * changed file, or the wrong key, is refused and never overwritten. The whole file is encrypted
 * at once, because the server reads it whole; no field is left readable. Each writing takes a new
 * random nonce.
 *
 * The key is 32 random bytes and lives only in the server's environment, never beside the file:
 *
 *   VISIBILITY_STORE_KEY        the key that encrypts, as base64 or 64 hexadecimal digits
 *   VISIBILITY_STORE_OLD_KEYS   earlier keys, separated by commas: they only decrypt
 *   VISIBILITY_STORE_PLAIN=1    development only: keep the store readable, without a key
 *
 * Whoever loses the key loses the store. docs/DATA-PROTECTION.md says how to keep and change it.
 */

const FORMAT = 'searchunveil.encrypted-store';
const ALGORITHM = 'aes-256-gcm';
const KEY_BYTES = 32;
const NONCE_BYTES = 12;
const TAG_BYTES = 16;
/** The text is filled with spaces up to a multiple of this, so its size counts no subscribers. */
const PADDED_TO = 4096;

/** An encrypted store as its file holds it: what it takes to decrypt it, except the key. */
export interface EncryptedStore {
  readonly format: typeof FORMAT;
  readonly version: 1;
  readonly algorithm: typeof ALGORITHM;
  /** Which key encrypted it: a fingerprint, from which the key can't be worked out. */
  readonly key: string;
  readonly nonce: string;
  readonly tag: string;
  readonly data: string;
}

export function isEncryptedStore(value: unknown): value is EncryptedStore {
  if (typeof value !== 'object' || value === null) return false;
  const file = value as Record<string, unknown>;
  return (
    file['format'] === FORMAT &&
    file['version'] === 1 &&
    file['algorithm'] === ALGORITHM &&
    ['key', 'nonce', 'tag', 'data'].every((name) => typeof file[name] === 'string')
  );
}

/** A new key, as the settings take it. */
export function newStoreKey(): string {
  return randomBytes(KEY_BYTES).toString('base64');
}

/** Reads a key from a setting. Its errors name the setting and never repeat its value. */
function readKey(text: string, setting: string): Buffer {
  const value = text.trim();
  const bytes = /^[0-9a-f]{64}$/i.test(value)
    ? Buffer.from(value, 'hex')
    : /^[A-Za-z0-9+/_-]{43}=?$/.test(value)
      ? Buffer.from(value, 'base64')
      : null;
  if (bytes?.length !== KEY_BYTES) {
    throw new Error(`${setting} must be 32 random bytes, as base64 or 64 hexadecimal digits.`);
  }
  // Random bytes repeat little; a typed or made-up key repeats a lot and could be guessed.
  if (new Set(bytes).size < 16) throw new Error(`${setting} is not random: make a new key.`);
  return bytes;
}

const fingerprint = (key: Buffer) =>
  createHash('sha256').update('SearchUnveil store key\0').update(key).digest('hex').slice(0, 16);

/** What is encrypted with the text's proof: the rest of the file can't be swapped or edited. */
const boundTo = (key: string) => Buffer.from(JSON.stringify([FORMAT, 1, ALGORITHM, key]), 'utf8');

export class StoreCipher {
  readonly #keys = new Map<string, KeyObject>();
  /** The fingerprint of the key that encrypts. */
  readonly current: string;

  /** `current` encrypts; it and `old` decrypt. */
  constructor(current: string, old: readonly string[] = []) {
    const add = (text: string, setting: string) => {
      const bytes = readKey(text, setting);
      const name = fingerprint(bytes);
      this.#keys.set(name, createSecretKey(bytes));
      return name;
    };
    this.current = add(current, 'VISIBILITY_STORE_KEY');
    for (const text of old) add(text, 'VISIBILITY_STORE_OLD_KEYS');
  }

  encrypt(text: string): EncryptedStore {
    const key = this.#keys.get(this.current);
    if (key === undefined) throw new Error('The store has no key.');
    const nonce = randomBytes(NONCE_BYTES);
    const cipher = createCipheriv(ALGORITHM, key, nonce, { authTagLength: TAG_BYTES });
    cipher.setAAD(boundTo(this.current));
    const bytes = Buffer.from(text, 'utf8');
    const filling = Buffer.alloc((PADDED_TO - (bytes.length % PADDED_TO)) % PADDED_TO, ' ');
    const data = Buffer.concat([cipher.update(bytes), cipher.update(filling), cipher.final()]);
    return {
      format: FORMAT,
      version: 1,
      algorithm: ALGORITHM,
      key: this.current,
      nonce: nonce.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      data: data.toString('base64'),
    };
  }

  /** The text, or an error when no key fits or anything in the file was changed. */
  decrypt(file: EncryptedStore): string {
    const key = this.#keys.get(file.key);
    if (key === undefined) {
      throw new Error(
        `The store was encrypted with another key (${file.key.slice(0, 16)}). Set that key again, as VISIBILITY_STORE_KEY or in VISIBILITY_STORE_OLD_KEYS.`,
      );
    }
    try {
      const nonce = Buffer.from(file.nonce, 'base64');
      const tag = Buffer.from(file.tag, 'base64');
      if (nonce.length !== NONCE_BYTES || tag.length !== TAG_BYTES) throw new Error('length');
      const decipher = createDecipheriv(ALGORITHM, key, nonce, { authTagLength: TAG_BYTES });
      decipher.setAAD(boundTo(file.key));
      decipher.setAuthTag(tag);
      const data = Buffer.from(file.data, 'base64');
      return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    } catch {
      throw new Error(
        'The store was changed or damaged since it was written: it is left as it is.',
      );
    }
  }
}

type Environment = Readonly<Record<string, string | undefined>>;

/**
 * How the store is kept, from the environment: with a cipher, readable on purpose (`null`), or
 * not at all (`undefined`), because no key is set and nobody asked for a readable store.
 */
export function storeCipherFrom(env: Environment): StoreCipher | null | undefined {
  const current = (env['VISIBILITY_STORE_KEY'] ?? '').trim();
  const old = (env['VISIBILITY_STORE_OLD_KEYS'] ?? '')
    .split(',')
    .map((text) => text.trim())
    .filter((text) => text !== '');
  if (current !== '') return new StoreCipher(current, old);
  if (old.length > 0) throw new Error('VISIBILITY_STORE_OLD_KEYS needs VISIBILITY_STORE_KEY too.');
  return (env['VISIBILITY_STORE_PLAIN'] ?? '').trim() === '1' ? null : undefined;
}

export const NO_STORE_KEY =
  'VISIBILITY_STORE_KEY is not set: subscribers are kept only encrypted. Make a key with `node apps/server/scripts/store-encryption.ts new-key`.';
