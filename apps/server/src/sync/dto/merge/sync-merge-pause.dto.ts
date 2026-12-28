import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsISO8601,
  IsOptional,
  IsUUID,
  Matches,
} from 'class-validator';

import { PauseOrigin } from '@/generated/prisma/client';

export class SyncMergePauseDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: '2026-01-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  startDate: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  endDate?: string | null;

  @ApiProperty({ enum: PauseOrigin })
  @IsEnum(PauseOrigin)
  origin: PauseOrigin;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsISO8601()
  endedAt?: string | null;
}
