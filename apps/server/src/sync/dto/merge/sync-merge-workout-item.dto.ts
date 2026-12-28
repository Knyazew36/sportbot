import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import { SyncMergeSetDto } from './sync-merge-set.dto';

export class SyncMergeWorkoutItemDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty()
  @IsInt()
  exerciseId: number;

  @ApiProperty()
  @IsInt()
  position: number;

  @ApiProperty()
  @IsBoolean()
  done: boolean;

  @ApiProperty()
  @IsInt()
  plannedSets: number;

  @ApiProperty()
  @IsInt()
  repsMin: number;

  @ApiProperty()
  @IsInt()
  repsMax: number;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  superset?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsNumber()
  targetWeight?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  replacedExerciseId?: number | null;

  @ApiProperty({ type: [SyncMergeSetDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeSetDto)
  sets: SyncMergeSetDto[];
}
