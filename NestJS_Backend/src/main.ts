import { existsSync } from 'node:fs';
import { createApp } from './app.factory.js';
import { parseEnv } from './config/env.js';

// Local development reads .env; deployed environments use App Service settings / Key Vault.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}
const env = parseEnv(process.env);
const app = await createApp(env);
if (env.DB_DRIVER === 'sqlite') {
  await app.listen(env.PORT, '127.0.0.1');
} else {
  await app.listen(env.PORT);
}
