import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';

export class SyncMergeStretchSessionDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  routineId?: number | null;

  @ApiProperty()
  @IsString()
  routineName: string;

  @ApiProperty({ example: '2026-01-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiProperty()
  @IsISO8601()
  startedAt: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  finishedAt?: string | null;
}
