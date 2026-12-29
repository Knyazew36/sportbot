import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

import { FastingStreakMode } from '@/generated/prisma/client';

import {
  FAST_MAX_MINUTES,
  FAST_MIN_MINUTES,
  FAST_REMIND_BEFORE,
} from '../fasting.constants';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class UpdateFastingSettingsDto {
  @ApiPropertyOptional({ description: 'Включить или выключить голодание' })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ example: '20:00', description: 'Последняя еда' })
  @IsOptional()
  @Matches(TIME, { message: 'Время в формате ЧЧ:ММ' })
  fastStart?: string;

  @ApiPropertyOptional({
    example: 960,
    description: `Цель без еды, мин: ${FAST_MIN_MINUTES}..${FAST_MAX_MINUTES}`,
  })
  @IsOptional()
  @IsInt()
  @Min(FAST_MIN_MINUTES, { message: 'Без еды — не меньше 12 часов' })
  @Max(FAST_MAX_MINUTES, { message: 'Без еды — не больше 23 часов' })
  fastMinutes?: number;

  // Без enum в описании: orval сделал бы из чисел отдельный тип, а в форме это обычное число
  @ApiPropertyOptional({
    example: 30,
    description: `За сколько минут до конца окна еды напомнить: ${FAST_REMIND_BEFORE.join(', ')}; 0 — не надо`,
  })
  @IsOptional()
  @IsIn(FAST_REMIND_BEFORE, { message: 'Выбери время напоминания из списка' })
  remindBefore?: number;

  @ApiPropertyOptional({
    description: 'Написать, когда начался период без еды',
  })
  @IsOptional()
  @IsBoolean()
  remindStart?: boolean;

  @ApiPropertyOptional({ description: 'Написать, когда цель взята' })
  @IsOptional()
  @IsBoolean()
  remindGoal?: boolean;

  @ApiPropertyOptional({
    enum: FastingStreakMode,
    enumName: 'FastingStreakMode',
  })
  @IsOptional()
  @IsEnum(FastingStreakMode, { message: 'Выбери, как считать серию' })
  streakMode?: FastingStreakMode;

  @ApiPropertyOptional({ example: 5, description: 'Дней в неделю: 1..6' })
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Хотя бы один день в неделю' })
  @Max(6, { message: 'Не больше шести дней: семь — это «каждый день»' })
  weeklyGoal?: number;

  @ApiPropertyOptional({
    description: 'Когда принято «не совет врача» (ISO)',
  })
  @IsOptional()
  @IsISO8601({}, { message: 'Время в формате ISO' })
  disclaimerAcceptedAt?: string;
}
