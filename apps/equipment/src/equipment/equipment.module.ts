import { Module, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { EquipmentController } from './equipment.controller';
import { EquipmentService } from './equipment.service';
import { Equipment } from './entity/equipment.entity';
import type { TenantRequest } from 'src/tenant/tenant.interfaces';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  controllers: [EquipmentController],
  providers: [
    EquipmentService,
    {
      provide: 'EQUIPMENT_REPOSITORY',
      scope: Scope.REQUEST,
      inject: [REQUEST],
      useFactory: (req: TenantRequest) => {
        if (!req.tenantEm) {
          throw new Error('Tenant EntityManager missing (middleware/header?)');
        }
        return req.tenantEm.getRepository(Equipment);
      },
    },
  ],
  imports:[DatabaseModule]
})
export class EquipmentModule {}
