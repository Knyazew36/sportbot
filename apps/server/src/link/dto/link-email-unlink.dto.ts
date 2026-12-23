import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class LinkEmailUnlinkDto {
  @ApiPropertyOptional({
    description:
      'Текущий пароль: обязателен, если задан и запрос идёт не из мини-приложения',
  })
  @IsOptional()
  @IsString()
  currentPassword?: string;
}
