import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import { SyncMergeComplexItemDto } from './sync-merge-complex-item.dto';

export class SyncMergeComplexDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsInt()
  position: number;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsString()
  cardioName?: string | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  cardioMinutes?: number | null;

  @ApiProperty({ type: Number, nullable: true, required: false })
  @IsOptional()
  @IsInt()
  warmupMinutes?: number | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  @IsOptional()
  @IsUUID()
  variantOfClientId?: string | null;

  @ApiProperty({ type: [SyncMergeComplexItemDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => SyncMergeComplexItemDto)
  items: SyncMergeComplexItemDto[];
}
