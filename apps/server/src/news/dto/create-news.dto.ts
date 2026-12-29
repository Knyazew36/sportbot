import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class CreateNewsDto {
  @ApiProperty({ maxLength: 3500 })
  @IsString()
  @IsNotEmpty({ message: 'Напиши текст новости' })
  @MaxLength(3500, { message: 'Не длиннее 3500 символов' })
  text: string;

  @ApiPropertyOptional({ description: 'Кнопка «Открыть приложение»' })
  @IsOptional()
  @IsBoolean()
  openApp?: boolean;

  @ApiPropertyOptional({ maxLength: 40 })
  @ValidateIf((dto: CreateNewsDto) => !!dto.linkUrl)
  @IsString()
  @IsNotEmpty({ message: 'Подпиши кнопку' })
  @MaxLength(40, { message: 'Не длиннее 40 символов' })
  linkText?: string;

  @ApiPropertyOptional({ example: 'https://t.me/channel' })
  @ValidateIf((dto: CreateNewsDto) => !!dto.linkText || !!dto.linkUrl)
  @IsUrl(
    { protocols: ['https'], require_protocol: true },
    { message: 'Нужна ссылка https://' },
  )
  linkUrl?: string;
}
