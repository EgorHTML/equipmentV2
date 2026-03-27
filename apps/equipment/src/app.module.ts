import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TenantDbMiddleware } from './tenant/tenant-db.middleware';
import { CategoriesModule } from './category/categories.module';
import { DatabaseModule } from './database/database.module';
import { EquipmentModule } from './equipment/equipment.module';

@Module({
  imports: [DatabaseModule, CategoriesModule, EquipmentModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantDbMiddleware).forRoutes('*');
  }
}
