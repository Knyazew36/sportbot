import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';

import {
  PlanDayType,
  TrackingMode,
  WorkoutStatus,
} from '@/generated/prisma/client';

import { SyncMergeStretchDto } from './sync-merge-stretch.dto';
import { SyncMergeWorkoutItemDto } from './sync-merge-workout-item.dto';

export class SyncMergeWorkoutDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsUUID()
  complexClientId?: string | null;

  @ApiProperty()
  @IsString()
  complexName: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsString()
  cardioName?: string | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  cardioMinutes?: number | null;

  @ApiProperty({ example: '2026-01-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiProperty({ enum: PlanDayType, description: 'Тип дня плана на эту дату' })
  @IsEnum(PlanDayType)
  dayType: PlanDayType;

  @ApiProperty({ enum: TrackingMode })
  @IsEnum(TrackingMode)
  mode: TrackingMode;

  @ApiProperty({ enum: WorkoutStatus })
  @IsEnum(WorkoutStatus)
  status: WorkoutStatus;

  @ApiProperty()
  @IsBoolean()
  unplanned: boolean;

  @ApiProperty()
  @IsISO8601()
  startedAt: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  finishedAt?: string | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  warmupMinutes?: number | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  warmupFinishedAt?: string | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  cooldownStartedAt?: string | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  cooldownFinishedAt?: string | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  heartRateAvg?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  heartRateMax?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  calories?: number | null;

  @ApiProperty({ type: [SyncMergeWorkoutItemDto] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeWorkoutItemDto)
  items: SyncMergeWorkoutItemDto[];

  @ApiProperty({ type: [SyncMergeStretchDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeStretchDto)
  stretches: SyncMergeStretchDto[];
}
