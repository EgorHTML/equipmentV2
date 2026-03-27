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
} from 'class-validator';

export class CreateEquipmentDto {
  @ApiPropertyOptional({
    example: '716a2db3-68bc-4f51-8040-f41b90445119',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({
    example: 'b9a59baa-5d9d-46d0-987c-b127fbd6580c',
    format: 'uuid',
  })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 'Клавиатура Logitech K120' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'SN-123456789' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  serialNumber?: string;

  @ApiPropertyOptional({ example: '2026-12-31T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  warrantyEnd?: string;

  @ApiPropertyOptional({ example: 'ART-001' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  article?: string;

  @ApiPropertyOptional({ example: 'Описание оборудования' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantityTotal?: number;

  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantityAvailable?: number;
}
