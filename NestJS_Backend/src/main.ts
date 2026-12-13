import { existsSync } from 'node:fs';
import { createApp } from './app.factory.js';
import { parseEnv } from './config/env.js';
import { listenDevProxySocket } from './database/dev-proxy-socket.js';

// Local development reads .env; deployed environments use App Service settings / Key Vault.
// The explicit local launcher uses only its process environment, not a deployed .env.
if (process.env.DEV_AUTH_MODE !== 'local-auto-login' && existsSync('.env')) {
  process.loadEnvFile('.env');
}
const env = parseEnv(process.env);
const app = await createApp(env);
if (env.DEV_AUTH_MODE === 'auto-login') {
  await listenDevProxySocket(app, env);
} else if (env.DB_DRIVER === 'sqlite') {
  await app.listen(env.PORT, '127.0.0.1');
} else {
  await app.listen(env.PORT);
}
