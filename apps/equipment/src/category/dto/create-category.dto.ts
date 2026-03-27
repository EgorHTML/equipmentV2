import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Клавиатуры' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;
}
