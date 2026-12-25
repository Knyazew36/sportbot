import { IsInt, IsOptional, Max, Min } from 'class-validator';

/** workout.health: сводка с часов за время тренировки. */
export class SyncWorkoutHealthDto {
  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(260)
  heartRateAvg?: number | null;

  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(260)
  heartRateMax?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20_000)
  calories?: number | null;
}
