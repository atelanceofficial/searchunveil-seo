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

/**
 * Adds a check and returns what is kept: as many of the latest as fit, the oldest going first.
 * A check too large to be kept even alone is not kept, and the earlier ones stay as they were.
 */
export function keepCheck(record: VisibilityRecord): VisibilityRecord[] {
  const earlier = loadChecks();
  let kept = [...earlier, record].slice(-HISTORY_LIMIT);
  while (kept.length > 0) {
    const text = `[${kept.map((entry) => serializeVisibilityRecord(entry)).join(',')}]`;
    if (writeStored('visibility-records', text)) return kept;
    if (kept.length === 1) break;
    kept = kept.slice(1);
  }
  return earlier;
}

export function forgetChecks(): void {
  removeStored('visibility-records');
}
