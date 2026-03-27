/* eslint-disable @typescript-eslint/no-misused-promises */

import { Inject, Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import type { TenantRequest } from './tenant.interfaces';
import { DataSource } from 'typeorm';
import { TenantSchemaService } from 'src/database/tenant-schema.service';

function shouldBypassTenantContext(path: string) {
  return (
    path === '/health' ||
    path.startsWith('/equipment/docs') ||
    path.startsWith('/equipment/docs-json')
  );
}

function validateSchemaName(schema: string) {
  if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(schema)) {
    throw new Error('Invalid schema');
  }
}

@Injectable()
export class TenantDbMiddleware implements NestMiddleware {
  constructor(
    @Inject('DATA_SOURCE') private readonly dataSource: DataSource,
    private readonly tenantSchemaService: TenantSchemaService,
  ) {}

  private attachUserContext(req: TenantRequest): void {
    const rawUserContext = req.headers['x-user-context'];
    if (!rawUserContext) {
      return;
    }

    const value = Array.isArray(rawUserContext)
      ? rawUserContext[0]
      : rawUserContext;

    try {
      req.userContext = {
        payload: JSON.parse(value) as Record<string, unknown>,
      };
      return;
    } catch {
      // ignore and try base64url fallback
    }

    try {
      const decoded = Buffer.from(value, 'base64url').toString('utf8');
      req.userContext = {
        payload: JSON.parse(decoded) as Record<string, unknown>,
      };
    } catch {
      req.userContext = undefined;
    }
  }

  async use(req: TenantRequest, res: Response, next: NextFunction) {
    this.attachUserContext(req);

    if (shouldBypassTenantContext(req.path)) {
      return next();
    }

    const schema = String(req.headers['x-tenant-schema'] || '').trim();

    try {
      validateSchemaName(schema);
      await this.tenantSchemaService.ensureSchemaInitialized(schema);
    } catch {
      return res.status(400).json({ message: 'Bad x-tenant-schema header' });
    }

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();

    await qr.query(
      `SELECT set_config('search_path', quote_ident($1) || ',public', true);`,
      [schema],
    );

    req.tenantSchema = schema;
    req.tenantEm = qr.manager;

    const cleanup = async (ok: boolean) => {
      try {
        if (ok) {
          await qr.commitTransaction();
        } else {
          await qr.rollbackTransaction();
        }
      } finally {
        await qr.release();
      }
    };

    res.on('finish', () => cleanup(res.statusCode < 400).catch(() => {}));
    res.on('close', () => {
      if (!res.writableEnded) {
        cleanup(false).catch(() => {});
      }
    });

    next();
  }
}
