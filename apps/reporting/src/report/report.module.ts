import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { PermissionsGuard } from 'src/common/auth/permissions.guard';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ReportController],
  providers: [ReportService, PermissionsGuard],
})
export class ReportModule {}
