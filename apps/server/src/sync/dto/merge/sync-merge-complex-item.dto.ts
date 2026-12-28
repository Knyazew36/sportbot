import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsUUID } from 'class-validator';

export class SyncMergeComplexItemDto {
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
  @IsInt()
  sets: number;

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
}
