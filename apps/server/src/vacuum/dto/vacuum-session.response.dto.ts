import { ApiProperty } from '@nestjs/swagger';

import { VacuumPose } from '@/generated/prisma/client';

export class VacuumSessionResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'uuid занятия с клиента' })
  clientId: string;

  @ApiProperty({ example: '2027-01-02' })
  date: string;

  @ApiProperty({ example: '2027-01-02T06:00:00.000Z' })
  startedAt: string;

  @ApiProperty()
  level: number;

  @ApiProperty({ enum: VacuumPose, enumName: 'VacuumPose' })
  pose: VacuumPose;

  @ApiProperty()
  targetHolds: number;

  @ApiProperty()
  targetSeconds: number;

  @ApiProperty({ type: [Number], description: 'Подходы, секунды' })
  holds: number[];
}
