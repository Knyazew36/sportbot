import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { PlanExerciseDto } from './plan-exercise.dto';

export class PlanComplexDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  id?: number | null;

  @IsString()
  name: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  warmupMinutes?: number | null;

  @IsArray()
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => PlanExerciseDto)
  exercises: PlanExerciseDto[];
}
