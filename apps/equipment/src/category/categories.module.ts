import { Module, Scope } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { Category } from './category.entity';
import { REQUEST } from '@nestjs/core';
import { TenantRequest } from 'src/tenant/tenant.interfaces';

@Module({
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    {
      provide: 'CATEGORY_REPOSITORY',
      scope: Scope.REQUEST,
      inject: [REQUEST],
      useFactory: (req: TenantRequest) => {
        if (!req.tenantEm)
          throw new Error('Tenant EntityManager missing (middleware/header?)');
        return req.tenantEm.getRepository(Category);
      },
    },
  ],
  exports: [CategoriesService],
})
export class CategoriesModule {}
