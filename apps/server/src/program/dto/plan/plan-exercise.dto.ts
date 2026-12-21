import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

/** Упражнение из блока плана: здесь только типы, границы по мере проверяет импорт. */
export class PlanExerciseDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  id?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  exerciseId?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string | null;

  @Type(() => Number)
  @IsInt()
  sets: number;

  @Type(() => Number)
  @IsInt()
  repsMin: number;

  @Type(() => Number)
  @IsInt()
  repsMax: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  superset?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  targetWeight?: number | null;
}
