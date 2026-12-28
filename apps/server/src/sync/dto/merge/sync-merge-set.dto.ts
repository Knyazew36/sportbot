import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsUUID,
} from 'class-validator';

import { RepsReserve } from '@/generated/prisma/client';

export class SyncMergeSetDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty()
  @IsInt()
  number: number;

  @ApiProperty()
  @IsNumber()
  weight: number;

  @ApiProperty()
  @IsInt()
  reps: number;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  doneAt?: string | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  workSeconds?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  restTargetSeconds?: number | null;

  @ApiProperty({ enum: RepsReserve, nullable: true, required: false })
  @IsOptional()
  @IsEnum(RepsReserve)
  reserve?: RepsReserve | null;
}
