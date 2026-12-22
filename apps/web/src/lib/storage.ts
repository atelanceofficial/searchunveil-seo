/**
 * Browser storage for the little SearchUnveil keeps: the AI mention log, a language preference and, in
 * the server build, earlier AI visibility checks and a license key the person chose to remember.
 * Storage can be missing or refuse writes (private browsing, full quota, blocked site data),
 * so every access is guarded and failures are reported instead of thrown.
 */

const PREFIX = 'searchunveil:v1:';
const KEYS = ['locale', 'mentions', 'visibility-key', 'visibility-records'] as const;

export type StorageKey = (typeof KEYS)[number];

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStored(key: StorageKey): string | null {
  try {
    return storage()?.getItem(PREFIX + key) ?? null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refused to save. */
export function writeStored(key: StorageKey, value: string): boolean {
  try {
    const target = storage();
    if (target === null) return false;
    target.setItem(PREFIX + key, value);
    return true;
  } catch {
    return false;
  }
}

function removeVerified(target: Storage, name: string): boolean {
  try {
    target.removeItem(name);
    return target.getItem(name) === null;
  } catch {
    return false;
  }
}

export function removeStored(key: StorageKey): boolean {
  const target = storage();
  return target !== null && removeVerified(target, PREFIX + key);
}

/** Clear this application's records only, including the retired appearance setting.
 * Continue after a failed removal, but only report success after verification. */
export function clearStored(): boolean {
  const target = storage();
  if (target === null) return false;
  let cleared = true;
  for (const key of [...KEYS, 'theme']) {
    if (!removeVerified(target, PREFIX + key)) cleared = false;
  }
  return cleared;
}
