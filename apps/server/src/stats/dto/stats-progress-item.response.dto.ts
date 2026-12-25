import { ApiProperty } from '@nestjs/swagger';

import type { ProgressStatus, ProgressUnit } from '../stats.service';
import { StatsBestSetResponseDto } from './stats-best-set.response.dto';

const UNITS = ['kg', 'reps', 'sec', 'min'];

export class StatsProgressItemResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({
    enum: UNITS,
    enumName: 'ProgressUnit',
    description:
      'В чём прогресс: kg — лучший подход по весу; reps — без веса, по повторам; sec/min — на время',
  })
  unit: ProgressUnit;

  @ApiProperty({
    enum: ['TOTAL', 'PAIR', 'PER_SIDE'],
    description: 'Как считать вес: вес подхода при PAIR — одного из двух',
  })
  weightMode: 'TOTAL' | 'PAIR' | 'PER_SIDE';

  @ApiProperty({
    type: StatsBestSetResponseDto,
    description: 'Лучший подход за всё время',
  })
  best: StatsBestSetResponseDto;

  @ApiProperty({
    type: StatsBestSetResponseDto,
    nullable: true,
    description: 'Лучший подход за период; null — в периоде не делали',
  })
  periodBest: StatsBestSetResponseDto | null;

  @ApiProperty({
    description:
      'Изменение за период: последняя тренировка против первой, со знаком; 0 — без изменений',
  })
  delta: number;

  @ApiProperty({
    enum: UNITS,
    enumName: 'ProgressUnit',
    description:
      'В чём изменение: у упражнения с весом — reps, если вес не менялся',
  })
  deltaUnit: ProgressUnit;

  @ApiProperty({ description: 'Тренировок с упражнением за период' })
  sessions: number;

  @ApiProperty({ example: '2026-10-13' })
  lastDate: string;

  @ApiProperty({
    enum: ['growing', 'flat', 'stalled', 'idle'],
    enumName: 'ProgressStatus',
    description:
      'growing — растёт; flat — без изменений; stalled — 3 недели без роста; idle — в периоде не делали',
  })
  status: ProgressStatus;

  @ApiProperty({
    description:
      'Пора прибавить вес: в последней тренировке во всех рабочих подходах взят верх диапазона повторов',
  })
  raise: boolean;

  @ApiProperty({
    type: [Number],
    description:
      'Значения для мини-графика за период: у упражнений с весом — расчётный максимум, он растёт и от веса, и от повторов',
  })
  spark: number[];
}
