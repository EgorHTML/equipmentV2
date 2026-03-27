import { IsOptional, IsString, MaxLength } from 'class-validator';

export class FindAllCategoryDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;
}
