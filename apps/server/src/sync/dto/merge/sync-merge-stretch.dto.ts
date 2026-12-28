import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsUUID } from 'class-validator';

import { CooldownBlock } from '@/generated/prisma/client';

export class SyncMergeStretchDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty()
  @IsInt()
  stretchId: number;

  @ApiProperty({ enum: CooldownBlock })
  @IsEnum(CooldownBlock)
  block: CooldownBlock;

  @ApiProperty()
  @IsInt()
  position: number;
}
