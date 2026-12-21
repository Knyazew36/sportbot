import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { PlanComplexDto } from './plan-complex.dto';

/** Блок плана из файла экспорта (sportbot.plan/1) после правок нейросети или вручную. */
export class PlanDocDto {
  @IsString()
  schema: string;

  @Type(() => Number)
  @IsInt()
  programId: number;

  @IsOptional()
  @IsString()
  base?: string | null;

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => PlanComplexDto)
  complexes: PlanComplexDto[];
}
