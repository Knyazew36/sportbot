import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsISO8601, IsOptional, IsUUID, Max, Min } from 'class-validator';

import { FAST_MAX_MINUTES, FAST_MIN_MINUTES } from '../fasting.constants';

export class CreateFastDto {
  @ApiPropertyOptional({
    description: 'uuid записи с клиента; без поля сервер выдаст свой',
  })
  @IsOptional()
  @IsUUID()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Начало (ISO); без поля — сейчас' })
  @IsOptional()
  @IsISO8601({}, { message: 'Время в формате ISO' })
  startedAt?: string;

  @ApiPropertyOptional({
    description: 'Конец (ISO); без поля голодание идёт',
  })
  @IsOptional()
  @IsISO8601({}, { message: 'Время в формате ISO' })
  endedAt?: string;

  @ApiPropertyOptional({
    description:
      'Цель, мин. Шлёт телефон: офлайн цель берётся из его настроек. Без поля — из настроек на сервере',
  })
  @IsOptional()
  @IsInt()
  @Min(FAST_MIN_MINUTES)
  @Max(FAST_MAX_MINUTES)
  targetMinutes?: number;
}
