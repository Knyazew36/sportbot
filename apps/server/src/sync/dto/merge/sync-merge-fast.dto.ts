import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsISO8601,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class SyncMergeFastDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty()
  @IsISO8601()
  startedAt: string;

  @ApiProperty({ type: String, nullable: true, description: 'null — идёт' })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsISO8601()
  endedAt: string | null;

  @ApiProperty({ description: 'Цель на момент старта, мин' })
  @IsInt()
  @Min(1)
  @Max(24 * 60)
  targetMinutes: number;
}
