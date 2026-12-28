import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { trustedProxyFrom } from './client-address.ts';
import { fetchPage } from './fetch-page.ts';
import { createApp } from './server.ts';
import { visibilityFromEnv } from './visibility/config.ts';

/**
 * Starts SearchUnveil with its server. Page reviews need no API key. Settings come from the
 * environment:
 *
 *   PORT          port to listen on (8787)
 *   HOST          interface to listen on (127.0.0.1; 0.0.0.0 to accept others)
 *   TRUST_PROXY   behind a proxy: how many there are (1), or the header they set with the
 *                 visitor's address (cf-connecting-ip); see client-address.ts
 *
 * The AI visibility check is on only when a provider key is set; visibility/config.ts lists its
 * settings.
 */

const env = process.env;
const port = Number(env['PORT'] ?? 8787);
const host = env['HOST'] ?? '127.0.0.1';
const staticDir = fileURLToPath(new URL('../../web/dist-server/', import.meta.url));

if (!existsSync(new URL('index.html', `file://${staticDir}`))) {
  process.stderr.write('The web app is not built yet. Run `npm run build:server` first.\n');
  process.exit(1);
}

const { service: visibility, notes } = await visibilityFromEnv(env);
for (const note of notes) process.stdout.write(`${note}\n`);

const server = createApp({
  staticDir,
  fetchPage: (address, signal, hold) => fetchPage(address, { signal, hold }),
  proxy: trustedProxyFrom(env, (note) => process.stdout.write(`${note}\n`)),
  visibility,
});

server.listen(port, host, () => {
  process.stdout.write(
    `SearchUnveil is running at http://${host.includes(':') ? `[${host}]` : host}:${String(port)}\n`,
  );
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  });
}
