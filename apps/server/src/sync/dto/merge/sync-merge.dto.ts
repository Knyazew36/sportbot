import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import { SyncMergeBodyWeightDto } from './sync-merge-body-weight.dto';
import { SyncMergeFastDto } from './sync-merge-fast.dto';
import { SyncMergeLimitationDto } from './sync-merge-limitation.dto';
import { SyncMergePauseDto } from './sync-merge-pause.dto';
import { SyncMergeProgramDto } from './sync-merge-program.dto';
import { SyncMergeStretchExclusionDto } from './sync-merge-stretch-exclusion.dto';
import { SyncMergeStretchSessionDto } from './sync-merge-stretch-session.dto';
import { SyncMergeVacuumSessionDto } from './sync-merge-vacuum-session.dto';
import { SyncMergeWorkoutDto } from './sync-merge-workout.dto';

/** Предел строк одного вида в пачке — телефон режет записи на части сам */
export const SYNC_MERGE_LIMIT = 200;

export class SyncMergeDto {
  @ApiProperty({ type: [SyncMergeProgramDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeProgramDto)
  programs: SyncMergeProgramDto[];

  @ApiProperty({ type: [SyncMergeWorkoutDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeWorkoutDto)
  workouts: SyncMergeWorkoutDto[];

  @ApiProperty({ type: [SyncMergeBodyWeightDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeBodyWeightDto)
  bodyWeights: SyncMergeBodyWeightDto[];

  @ApiProperty({ type: [SyncMergePauseDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergePauseDto)
  pauses: SyncMergePauseDto[];

  @ApiProperty({ type: [SyncMergeLimitationDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeLimitationDto)
  limitations: SyncMergeLimitationDto[];

  @ApiProperty({ type: [SyncMergeStretchExclusionDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeStretchExclusionDto)
  stretchExclusions: SyncMergeStretchExclusionDto[];

  @ApiProperty({ type: [SyncMergeStretchSessionDto] })
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeStretchSessionDto)
  stretchSessions: SyncMergeStretchSessionDto[];

  @ApiProperty({
    type: [SyncMergeFastDto],
    required: false,
    description: 'Голодания гостя; сборки до голодания поле не шлют',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeFastDto)
  fasts?: SyncMergeFastDto[];

  @ApiProperty({
    type: [SyncMergeVacuumSessionDto],
    required: false,
    description: 'Занятия вакуумом гостя; сборки до вакуума поле не шлют',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SYNC_MERGE_LIMIT)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeVacuumSessionDto)
  vacuumSessions?: SyncMergeVacuumSessionDto[];

  @ApiProperty({
    type: String,
    nullable: true,
    required: false,
    description: 'Активная программа гостя — берётся, только если в аккаунте своей нет',
  })
  @IsOptional()
  @IsUUID()
  activeProgramClientId?: string | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsUUID()
  nextComplexClientId?: string | null;
}
