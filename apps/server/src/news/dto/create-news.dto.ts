import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { NEWS_SCREENS } from '../news.constants';

export class CreateNewsDto {
  @ApiProperty({ maxLength: 3500 })
  @IsString()
  @IsNotEmpty({ message: 'Напиши текст новости' })
  @MaxLength(3500, { message: 'Не длиннее 3500 символов' })
  text: string;

  @ApiPropertyOptional({
    description: 'Экран приложения за кнопкой; нет — без кнопки',
    enum: Object.keys(NEWS_SCREENS),
  })
  @IsOptional()
  @IsIn(Object.keys(NEWS_SCREENS), { message: 'Неизвестный экран' })
  screen?: string;

  @ApiPropertyOptional({
    maxLength: 40,
    description: 'Подпись кнопки экрана',
  })
  @IsOptional()
  @IsString()
  @MaxLength(40, { message: 'Не длиннее 40 символов' })
  screenText?: string;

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

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Картинка jpeg/png/webp до 5 МБ',
  })
  @IsOptional()
  image?: unknown;
}
