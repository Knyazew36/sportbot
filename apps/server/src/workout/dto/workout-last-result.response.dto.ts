import { ApiProperty } from '@nestjs/swagger';

import { RepsReserve } from '@/generated/prisma/client';

import { WorkoutLastSetResponseDto } from './workout-last-set.response.dto';

export class WorkoutLastResultResponseDto {
  @ApiProperty({ example: '2026-10-10' })
  date: string;

  @ApiProperty({ type: [WorkoutLastSetResponseDto] })
  sets: WorkoutLastSetResponseDto[];

  @ApiProperty({
    enum: RepsReserve,
    enumName: 'RepsReserve',
    nullable: true,
    description:
      'Запас повторов в прошлый раз (последний ответ за упражнение); null — не отвечал',
  })
  reserve: RepsReserve | null;
}
