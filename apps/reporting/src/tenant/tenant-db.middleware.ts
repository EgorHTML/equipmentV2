import { Inject, Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import { DataSource } from 'typeorm';
import type { TenantRequest } from './tenant.interfaces';
import { TenantSchemaService } from 'src/database/tenant-schema.service';

@Injectable()
export class TenantDbMiddleware implements NestMiddleware {
  constructor(
    @Inject('DATA_SOURCE')
    private readonly dataSource: DataSource,
    private readonly tenantSchemaService: TenantSchemaService,
  ) {}

  private isBypassedPath(path: string): boolean {
    return (
      path === '/health' ||
      path.includes('/docs') ||
      path.endsWith('docs-json') ||
      path.endsWith('docs-yaml')
    );
  }

  private attachUserContext(req: TenantRequest): void {
    const encodedUserContext = req.headers['x-user-context'];
    if (!encodedUserContext) {
      return;
    }

    const value = Array.isArray(encodedUserContext)
      ? encodedUserContext[0]
      : encodedUserContext;

    try {
      req.userContext = { payload: JSON.parse(value) as Record<string, unknown> };
      return;
    } catch {
      // ignore and try base64url fallback
    }

    try {
      const decoded = Buffer.from(value, 'base64url').toString('utf8');
      req.userContext = { payload: JSON.parse(decoded) as Record<string, unknown> };
    } catch {
      req.userContext = undefined;
    }
  }

  async use(req: TenantRequest, res: Response, next: NextFunction): Promise<void> {
    this.attachUserContext(req);

    if (this.isBypassedPath(req.path)) {
      next();
      return;
    }

    const schema = String(req.headers['x-tenant-schema'] ?? '').trim();

    if (!schema) {
      res.status(400).json({ message: 'Missing x-tenant-schema header' });
      return;
    }

    try {
      await this.tenantSchemaService.ensureSchemaInitialized(schema);
    } catch {
      res.status(400).json({ message: 'Invalid tenant schema' });
      return;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    await queryRunner.query(
      `SELECT set_config('search_path', quote_ident($1) || ',public', true);`,
      [schema],
    );

    req.tenantSchema = schema;
    req.tenantEm = queryRunner.manager;

    const cleanup = async (shouldCommit: boolean): Promise<void> => {
      try {
        if (shouldCommit) {
          await queryRunner.commitTransaction();
        } else {
          await queryRunner.rollbackTransaction();
        }
      } finally {
        await queryRunner.release();
      }
    };

    res.on('finish', () => {
      void cleanup(res.statusCode < 400);
    });
    res.on('close', () => {
      if (!res.writableEnded) {
        void cleanup(false);
      }
    });

    next();
  }
}
