import { createHash, timingSafeEqual } from 'node:crypto';
import { EntityManager } from '@mikro-orm/postgresql';
import { Body, Controller, Get, Inject, Post, Req, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import type { AppRequest } from '../../common/http/app-request.js';
import type { Env } from '../../config/env.js';
import { ENV } from '../../config/env.module.js';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import { Public } from '../access/decorators.js';
import { AuditService } from '../audit/audit.service.js';
import { User } from '../identity/user.entity.js';
import { isTrustedOrigin } from './origin-check.js';
import { setSessionCookies } from './session-cookies.js';
import { SessionService } from './session.service.js';

const digest = (value: string) => createHash('sha256').update(value).digest();

const FORM = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tech Cockpit development sign-in</title><main><h1>Tech Cockpit — development only</h1><p>Synthetic data only. Sign in using the server-generated development password.</p><form method="post" action="/api/v1/auth/dev/login"><label>Development password <input type="password" name="password" autocomplete="current-password" required maxlength="256"></label><button type="submit">Sign in</button></form></main></html>';

/** Not registered in the PostgreSQL application or its OpenAPI contract. */
@ApiExcludeController()
@Controller({ path: 'auth/dev', version: '1' })
export class SqliteDevLoginController {
  constructor(
    @Inject(ENV) private readonly env: Env,
    private readonly em: EntityManager,
    private readonly sessions: SessionService,
    private readonly audit: AuditService,
  ) {}

  private allowed(req: AppRequest): boolean {
    return this.env.DB_DRIVER === 'sqlite' && this.env.SQLITE_DEV_ONLY === 'true' &&
      this.env.NODE_ENV !== 'production' &&
      (req.secure || this.env.DEV_AUTH_MODE === 'local-auto-login') &&
      (this.env.DEV_AUTH_MODE === 'auto-login' || this.env.DEV_AUTH_MODE === 'local-auto-login' || Boolean(this.env.SQLITE_DEV_PASSWORD));
  }

  @Get('login')
  @Public('Development-only password form; no session created on GET')
  form(@Req() req: AppRequest, @Res() res: Response): void {
    if (!this.allowed(req)) { res.sendStatus(404); return; }
    if (this.env.DEV_AUTH_MODE === 'auto-login' || this.env.DEV_AUTH_MODE === 'local-auto-login') {
      res.set('Cache-Control', 'no-store').redirect(303, this.env.APP_BASE_URL);
      return;
    }
    res.set('Cache-Control', 'no-store').type('html').send(FORM);
  }

  @Post('login')
  @Public('Development-only password authentication')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body('password') password: unknown, @Req() req: AppRequest, @Res() res: Response): Promise<void> {
    res.set('Cache-Control', 'no-store');
    if (!this.allowed(req) || this.env.DEV_AUTH_MODE === 'auto-login' || this.env.DEV_AUTH_MODE === 'local-auto-login') { res.sendStatus(404); return; }
    if (!isTrustedOrigin(req, [this.env.APP_BASE_URL])) { res.sendStatus(403); return; }
    if (typeof password !== 'string' || password.length > 256 ||
        !timingSafeEqual(digest(password), digest(this.env.SQLITE_DEV_PASSWORD!))) {
      await this.audit.recordSecurityEvent('auth.login.failed', req, 401, { method: 'sqlite-dev' });
      res.status(401).type('html').send(FORM);
      return;
    }
    await this.issueSession(req, res, false);
  }

  @Post('auto-login')
  @Public('Opt-in synthetic development session through restricted HTTPS proxy')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async autoLogin(@Req() req: AppRequest, @Res() res: Response): Promise<void> {
    res.set('Cache-Control', 'no-store');
    if (!this.allowed(req) || !['auto-login', 'local-auto-login'].includes(this.env.DEV_AUTH_MODE ?? '')) { res.sendStatus(404); return; }
    if (!isTrustedOrigin(req, [this.env.APP_BASE_URL])) { res.sendStatus(403); return; }
    await this.issueSession(req, res, true);
  }

  private async issueSession(req: AppRequest, res: Response, auto: boolean): Promise<void> {
    const user = await this.em.fork().findOne(User, { username: SQLITE_DEV_USERNAME, status: 'active', isExternal: false });
    if (!user) { res.sendStatus(403); return; }
    const tokens = await this.sessions.start(user.id, { ipAddress: req.ip ?? null, userAgent: req.headers['user-agent'] ?? null });
    await this.audit.recordSecurityEvent('auth.login', req, 303, { method: 'sqlite-dev' }, { userId: user.id, sessionId: tokens.sessionId });
    setSessionCookies(res, tokens);
    if (auto) {
      res.status(204).end();
    } else {
      res.redirect(303, this.env.APP_BASE_URL);
    }
  }
}
