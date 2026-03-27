import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { TicketCompanySnapshotDto, TicketUserSnapshotDto } from './ticket-snapshot.dto';

export class CreateTicketUsageDto {
  @ApiProperty({ example: '89f40459-9135-4053-b530-30fe8524a1c8' })
  @IsUUID()
  equipmentId: string;

  @ApiProperty({ example: 'INC-2025-0001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  ticketId: string;

  @ApiPropertyOptional({ example: 'https://hde.local/tickets/INC-2025-0001' })
  @IsOptional()
  @IsString()
  ticketUrl?: string;

  @ApiPropertyOptional({ example: 'IT Support' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  department?: string;

  @ApiPropertyOptional({ example: 'In progress' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  status?: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantityUsed: number;

  @ApiProperty({ example: '2025-04-02T10:30:00.000Z' })
  @IsDateString()
  ticketCreatedAt: string;

  @ApiPropertyOptional({ type: TicketCompanySnapshotDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TicketCompanySnapshotDto)
  company?: TicketCompanySnapshotDto;

  @ApiPropertyOptional({ type: TicketUserSnapshotDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TicketUserSnapshotDto)
  creator?: TicketUserSnapshotDto;

  @ApiPropertyOptional({ type: TicketUserSnapshotDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TicketUserSnapshotDto)
  executor?: TicketUserSnapshotDto;
}
