/**
 * Encrypts the subscriber store, or makes it readable again. Stop the server first.
 *
 * Usage (the store is VISIBILITY_STORE_FILE, or data/visibility-store.json; the key is
 * VISIBILITY_STORE_KEY, in the environment and never on the command line, where others could see it):
 *   node apps/server/scripts/store-encryption.ts new-key   prints a new key, once
 *   node apps/server/scripts/store-encryption.ts status    how the store is kept, and with which key
 *   node apps/server/scripts/store-encryption.ts encrypt   encrypts a readable store
 *   node apps/server/scripts/store-encryption.ts rotate    encrypts it again with the current key,
 *                                                          reading it with VISIBILITY_STORE_OLD_KEYS
 *   node apps/server/scripts/store-encryption.ts decrypt --yes   makes it readable again
 */
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { newStoreKey, storeCipherFrom, type StoreCipher } from '../src/visibility/store-cipher.ts';
import { convertStore, storeFileState } from '../src/visibility/store.ts';

const { values, positionals } = parseArgs({
  options: { file: { type: 'string' }, yes: { type: 'boolean', default: false } },
  allowPositionals: true,
});
const path = resolve(
  values.file ?? process.env['VISIBILITY_STORE_FILE'] ?? 'data/visibility-store.json',
);
const out = (text: string) => process.stdout.write(`${text}\n`);

function cipher(): StoreCipher {
  const found = storeCipherFrom(process.env);
  if (found === null || found === undefined) throw new Error('Set VISIBILITY_STORE_KEY first.');
  return found;
}

const count = (subscribers: number) => `${String(subscribers)} subscribers, read back and compared`;

try {
  switch (positionals[0] ?? '') {
    case 'new-key':
      out(newStoreKey());
      process.stderr.write(
        'Set it as VISIBILITY_STORE_KEY in the server and keep a copy in a password manager, apart from the store. Whoever loses it loses the store.\n',
      );
      break;
    case 'status': {
      const state = await storeFileState(path);
      out(`${path}: ${state.kind}${state.kind === 'encrypted' ? ` with key ${state.key}` : ''}`);
      const current = storeCipherFrom(process.env)?.current;
      if (current !== undefined) out(`VISIBILITY_STORE_KEY is key ${current}`);
      break;
    }
    case 'encrypt':
      out(`Encrypted ${path}: ${count((await convertStore(path, null, cipher())).subscribers)}.`);
      out('Delete readable copies of it, such as old backups.');
      break;
    case 'rotate': {
      const keys = cipher();
      const { subscribers } = await convertStore(path, keys, keys);
      out(`Encrypted ${path} with key ${keys.current}: ${count(subscribers)}.`);
      break;
    }
    case 'decrypt': {
      if (!values.yes) throw new Error('This writes the store readable to the disk. Add --yes.');
      const { subscribers } = await convertStore(path, cipher(), null);
      out(`${path} is readable again: ${count(subscribers)}.`);
      break;
    }
    default:
      throw new Error('Commands: new-key, status, encrypt, rotate, decrypt.');
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
