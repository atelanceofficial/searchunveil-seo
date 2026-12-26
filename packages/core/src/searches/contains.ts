import { fold } from '../text/fold.ts';

/**
 * Whether a search contains every word someone typed, in any order and also in part, so that the
 * list narrows from the first letter on. Case, accents and punctuation don't matter.
 */
export function containsWords(search: string, typed: string): boolean {
  const words = fold(typed)
    .split(' ')
    .filter((word) => word !== '');
  if (words.length === 0) return true;
  const text = fold(search);
  return words.every((word) => text.includes(word));
}
