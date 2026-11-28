import {
  parseVisibilityRecord,
  serializeVisibilityRecord,
  type VisibilityRecord,
} from '@searchunveil/core';
import { readStored, removeStored, writeStored } from './storage.ts';

/**
 * Finished checks, kept on this device only, so a person can see them again and compare them
 * over time. The server keeps no copy. The oldest go first when there is no room left.
 */

export const HISTORY_LIMIT = 10;

export function loadChecks(): VisibilityRecord[] {
  const raw = readStored('visibility-records');
  if (raw === null) return [];
  let entries: unknown;
  try {
    entries = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(entries)) return [];
  return entries.flatMap((entry) => {
    const parsed = parseVisibilityRecord(JSON.stringify(entry));
    return parsed.ok ? [parsed.value] : [];
  });
}

/** Adds a check and returns what is kept: as many of the latest as fit. */
export function keepCheck(record: VisibilityRecord): VisibilityRecord[] {
  let kept = [...loadChecks(), record].slice(-HISTORY_LIMIT);
  while (kept.length > 0) {
    const text = `[${kept.map((entry) => serializeVisibilityRecord(entry)).join(',')}]`;
    if (writeStored('visibility-records', text)) return kept;
    kept = kept.slice(1);
  }
  removeStored('visibility-records');
  return [];
}

export function forgetChecks(): void {
  removeStored('visibility-records');
}
