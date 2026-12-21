import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

/** complexItem.update: план подходов; границы по мере проверит сервис. */
export class SyncPlanDto {
  @IsInt()
  sets: number;

  @IsInt()
  repsMin: number;

  @IsInt()
  repsMax: number;

  /** null — убрать цель; не передан (старый клиент) — не менять */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999)
  targetWeight?: number | null;
}
