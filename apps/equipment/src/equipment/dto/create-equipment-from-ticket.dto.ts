import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { CreateEquipmentDto } from './create-equipment.dto';
import { CreateTicketUsageDto } from 'src/ticket-usage/dto/create-ticket-usage.dto';

export class CreateEquipmentFromTicketUsageDto extends OmitType(
  CreateTicketUsageDto,
  ['equipmentId'] as const,
) {}

export class CreateEquipmentFromTicketDto {
  @ApiProperty({ type: CreateEquipmentDto })
  @ValidateNested()
  @Type(() => CreateEquipmentDto)
  equipment: CreateEquipmentDto;

  @ApiProperty({ type: CreateEquipmentFromTicketUsageDto })
  @ValidateNested()
  @Type(() => CreateEquipmentFromTicketUsageDto)
  ticketUsage: CreateEquipmentFromTicketUsageDto;
}
