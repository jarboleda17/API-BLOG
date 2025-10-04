import { IsString, IsBoolean, IsOptional, IsNotEmpty, MaxLength, IsNumber, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsOptional()
  @ApiProperty()
  content: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  @ApiProperty()
  coverImage: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  @ApiProperty()
  summary: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  isDraft?: boolean;

  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  @ApiProperty()
  categories?: number[];
}
