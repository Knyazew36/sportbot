import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsUUID, Matches } from 'class-validator';

export class SyncMergeBodyWeightDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: '2026-01-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;

  @ApiProperty()
  @IsNumber()
  value: number;
}
