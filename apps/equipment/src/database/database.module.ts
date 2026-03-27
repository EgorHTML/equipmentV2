import { Module, Scope, UnauthorizedException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { EntityManager } from 'typeorm';
import { databaseProviders } from './database.providers';
import { Equipment } from 'src/equipment/entity/equipment.entity';
import type { TenantRequest } from 'src/tenant/tenant.interfaces';
import { TenantSchemaService } from './tenant-schema.service';

@Module({
  providers: [
    ...databaseProviders,
    TenantSchemaService,
    {
      provide: 'EQUIPMENT_REPOSITORY',
      scope: Scope.REQUEST,
      inject: [REQUEST],
      useFactory: (req: TenantRequest) => {
        if (!req.tenantEm) {
          throw new UnauthorizedException(
            'Tenant EntityManager is not available for current request',
          );
        }
        return req.tenantEm.getRepository(Equipment);
      },
    },
    {
      provide: 'TENANT_ENTITY_MANAGER',
      scope: Scope.REQUEST,
      inject: [REQUEST],
      useFactory: (req: TenantRequest): EntityManager => {
        if (!req.tenantEm) {
          throw new UnauthorizedException(
            'Tenant EntityManager is not available for current request',
          );
        }
        return req.tenantEm;
      },
    },
  ],
  exports: [
    ...databaseProviders,
    TenantSchemaService,
    'EQUIPMENT_REPOSITORY',
    'TENANT_ENTITY_MANAGER',
  ],
})
export class DatabaseModule {}
