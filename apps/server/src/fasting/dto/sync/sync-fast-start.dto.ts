import { IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';

import { FAST_MAX_MINUTES, FAST_MIN_MINUTES } from '../../fasting.constants';

/** fast.start с телефона: строка — clientId операции. */
export class SyncFastStartDto {
  @IsISO8601()
  startedAt: string;

  @IsOptional()
  @IsISO8601()
  endedAt?: string;

  /** Цель с телефона: офлайн она взята из его настроек */
  @IsInt()
  @Min(FAST_MIN_MINUTES)
  @Max(FAST_MAX_MINUTES)
  targetMinutes: number;
}
