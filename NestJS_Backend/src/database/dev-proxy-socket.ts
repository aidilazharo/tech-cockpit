import { chmodSync, lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Env } from '../config/env.js';

/** systemd must provision a service-owned runtime directory with no group
 * write or other access. Only the trusted proxy group can reach the socket.
 * No TCP listener, generated proxy token, or password is used in this mode.
 */
export async function listenDevProxySocket(app: NestExpressApplication, env: Env): Promise<void> {
  const socket = env.SQLITE_DEV_PROXY_SOCKET;
  if (env.DEV_AUTH_MODE !== 'auto-login' || env.DB_DRIVER !== 'sqlite' ||
      env.SQLITE_DEV_ONLY !== 'true' || !['development', 'test'].includes(env.NODE_ENV) ||
      !socket || !isAbsolute(socket) || process.getuid === undefined) {
    throw new Error('Development proxy requires a restricted Unix socket');
  }
  const directory = dirname(socket);
  const info = lstatSync(directory);
  if (!info.isDirectory() || realpathSync(directory) !== resolve(directory) ||
      info.uid !== process.getuid() || (info.mode & 0o027) !== 0) {
    throw new Error('Development socket directory must be service-owned, canonical, and mode 0750 or stricter');
  }
  // Fail rather than unlink a potentially active listener. systemd cleans
  // its RuntimeDirectory when the service stops.
  const oldMask = process.umask(0o077);
  try {
    await app.listen(socket);
    chmodSync(socket, 0o660);
  } finally {
    process.umask(oldMask);
  }
}
