import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { TicketUsageController } from './ticket-usage.controller';
import { TicketUsageService } from './ticket-usage.service';

@Module({
  imports: [DatabaseModule],
  controllers: [TicketUsageController],
  providers: [TicketUsageService],
  exports: [TicketUsageService],
})
export class TicketUsageModule {}
