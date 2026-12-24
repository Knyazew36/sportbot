import { ApiProperty } from '@nestjs/swagger';

export class ProgramExerciseResponseDto {
  @ApiProperty({ description: 'Упражнение в комплексе (ComplexExercise)' })
  id: number;

  @ApiProperty()
  exerciseId: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Основные мышцы через « · »' })
  muscles: string;

  @ApiProperty({ description: 'Личный черновик — «не проверено»' })
  draft: boolean;

  @ApiProperty()
  sets: number;

  @ApiProperty()
  repsMin: number;

  @ApiProperty()
  repsMax: number;

  @ApiProperty({
    enum: ['TOTAL', 'PAIR', 'PER_SIDE'],
    description:
      'Как считать вес: TOTAL — общий, PAIR — два одинаковых (вес подхода — одного), PER_SIDE — стороны по очереди (повторы — на сторону)',
  })
  weightMode: 'TOTAL' | 'PAIR' | 'PER_SIDE';

  @ApiProperty({
    enum: ['REPS', 'TIME', 'MINUTES'],
    description: 'Чем меряется: TIME — в repsMin/repsMax секунды',
  })
  measure: 'REPS' | 'TIME' | 'MINUTES';

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Номер суперсета в комплексе; участники идут подряд',
  })
  superset: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Целевой вес, кг; null — подставляется прошлый результат',
  })
  targetWeight: number | null;
}
