import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { SCHEMA_NAME_PATTERN } from '../tenant.utils';

export class CreateTenantDTO {
  @ApiProperty({
    example: 'acme.helpdeskeddy.local',
    description: 'Уникальный домен арендатора из JWT payload',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  domain: string;

  @ApiPropertyOptional({
    example: 't_acme',
    description: 'Имя PostgreSQL schema. Если не передано, будет сгенерировано из domain',
  })
  @IsOptional()
  @IsString()
  @Matches(SCHEMA_NAME_PATTERN, {
    message: 'schema_name must start with a letter and contain only letters, numbers and underscores',
  })
  @MaxLength(63)
  schema_name?: string;

  @ApiProperty({
    example: true,
    description: 'Активен ли tenant',
  })
  @IsBoolean()
  @IsNotEmpty()
  is_active: boolean;

  @ApiProperty({
    example: 'super-secret-signing-key',
    description: 'Секрет для проверки JWT этого tenant',
  })
  @IsString()
  @IsNotEmpty()
  jwt_secret: string;
}
