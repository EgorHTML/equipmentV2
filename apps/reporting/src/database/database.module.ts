import { Module, Scope, UnauthorizedException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { EntityManager } from 'typeorm';
import { databaseProviders } from './database.providers';
import { TenantSchemaService } from './tenant-schema.service';
import type { TenantRequest } from 'src/tenant/tenant.interfaces';

@Module({
  providers: [
    ...databaseProviders,
    TenantSchemaService,
    {
      provide: 'TENANT_ENTITY_MANAGER',
      scope: Scope.REQUEST,
      inject: [REQUEST],
      useFactory: (request: TenantRequest): EntityManager => {
        if (!request.tenantEm) {
          throw new UnauthorizedException(
            'Tenant EntityManager is not available for current request',
          );
        }

        return request.tenantEm;
      },
    },
  ],
  exports: [...databaseProviders, TenantSchemaService, 'TENANT_ENTITY_MANAGER'],
})
export class DatabaseModule {}
