import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { ReportModule } from './report/report.module';
import { ReportsController } from './reports/reports.controller';
import { TenantDbMiddleware } from './tenant/tenant-db.middleware';

@Module({
  imports: [DatabaseModule, ReportModule],
  controllers: [AppController, ReportsController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantDbMiddleware).forRoutes('*');
  }
}
