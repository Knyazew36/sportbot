import { IsBoolean, IsISO8601, IsOptional, ValidateIf } from 'class-validator';

/** fast.update с телефона: строка — clientId операции. */
export class SyncFastUpdateDto {
  @IsOptional()
  @IsISO8601()
  startedAt?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsISO8601()
  endedAt?: string | null;

  @IsOptional()
  @IsBoolean()
  skipped?: boolean;
}
