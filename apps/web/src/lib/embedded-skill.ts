// Loaded only when a coding assistant is selected. The offline build includes
// the same data. Fetching a ZIP would require relaxing the site's network policy.
export { default as release } from '../../../skill/dist/searchunveil-skill.zip?url&inline';
import { unpackSkill, type SkillFile } from './project-skill.ts';

let verified: Promise<SkillFile[]> | undefined;

// All assistants use the same verified bytes. Keep one copy while switching tabs.
export async function skillFiles(packed: string) {
  if (verified) return verified;
  const [, payload] = packed.split(',', 2);
  if (!payload) throw new Error('Missing package.');
  const raw = atob(payload);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  verified = unpackSkill(bytes).catch((error: unknown) => {
    verified = undefined;
    throw error;
  });
  return verified;
}
