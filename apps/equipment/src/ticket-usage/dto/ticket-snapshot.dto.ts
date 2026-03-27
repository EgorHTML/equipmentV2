import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class TicketCompanySnapshotDto {
  @ApiPropertyOptional({ example: 'company-42' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  id?: string;

  @ApiPropertyOptional({ example: 'ООО Ромашка' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}

export class TicketUserSnapshotDto {
  @ApiPropertyOptional({ example: 'user-7' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  id?: string;

  @ApiPropertyOptional({ example: 'Иван Петров' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ example: 'ivan@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;
}
