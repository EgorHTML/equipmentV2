import { Module } from '@nestjs/common';
import { TenantModule } from './tenant/tenant.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [TenantModule, DatabaseModule],
})
export class AppModule {}
