import { SERVER_BUILD } from './server-api.ts';

/**
 * Where data can go in this copy of the app, so privacy statements stay true:
 * - `local`: file analysis stays in this browser. An optional link opens online review.
 * - `server`: address checks and licensed AI checks can call the site's own server.
 * Both hosted builds have a separate live search page. Standalone has no live search.
 */
export type DataMode = 'local' | 'server';

export const DATA_MODE: DataMode = SERVER_BUILD ? 'server' : 'local';
