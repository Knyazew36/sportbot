import { ApiProperty } from '@nestjs/swagger';

export class StatsTonnageWeekResponseDto {
  @ApiProperty({ example: '2026-10-12', description: 'Понедельник недели' })
  weekStart: string;

  @ApiProperty({ description: 'Поднято за неделю, кг (вес × повторы)' })
  tonnage: number;

  @ApiProperty({ description: 'Тренировок с поднятым весом за неделю' })
  workouts: number;

  @ApiProperty({
    description:
      'Минут на тренировках с засечённым временем: без закрытых автоматически и внесённых вручную',
  })
  minutes: number;

  @ApiProperty({ description: 'Тренировок с засечённым временем' })
  timed: number;
}
