import { createHash, randomBytes } from 'node:crypto';

/**
 * License keys: one per subscriber, given to them once and kept by the server only as a
 * SHA-256 hash. A key is 24 random bytes, far too many to guess, so a plain hash is enough to
 * make a copy of the store useless for calling the API.
 */

export const LICENSE_KEY_PREFIX = 'su_';
const KEY_SHAPE = /^su_[A-Za-z0-9_-]{20,128}$/;

export function newLicenseKey(): string {
  return `${LICENSE_KEY_PREFIX}${randomBytes(24).toString('base64url')}`;
}

export function hashLicenseKey(key: string): string {
  return createHash('sha256').update(key, 'utf8').digest('hex');
}

/** The key from an `Authorization: Bearer su_…` header; `null` when there is none or it can't be one. */
export function licenseKeyFrom(header: string | undefined): string | null {
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header ?? '');
  const key = match?.[1];
  return key !== undefined && KEY_SHAPE.test(key) ? key : null;
}

export function newSubscriberId(): string {
  return `sub_${randomBytes(9).toString('base64url')}`;
}
