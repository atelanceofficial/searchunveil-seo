/** One layout for the browser installer, downloads and CLI. */
export const SKILL_CLIENTS = [
  { id: 'claude', name: 'Claude Code', folder: '.claude', prompt: '/searchunveil' },
  { id: 'cursor', name: 'Cursor', folder: '.cursor', prompt: '/searchunveil' },
  { id: 'codex', name: 'Codex', folder: '.agents', prompt: '$searchunveil' },
] as const;

// Only install the shipping files. Never copy reports or other files from a working skill.
export const SKILL_FILES = [
  'scripts/searchunveil.mjs',
  'references/visibility-check.md',
  'SKILL.md',
] as const;
