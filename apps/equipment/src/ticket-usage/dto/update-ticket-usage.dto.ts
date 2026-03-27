import { PartialType } from '@nestjs/swagger';
import { CreateTicketUsageDto } from './create-ticket-usage.dto';

export class UpdateTicketUsageDto extends PartialType(CreateTicketUsageDto) {}
