import { ApiProperty } from '@nestjs/swagger';

import { WorkoutHealthResponseDto } from './workout-health.response.dto';
import { WorkoutMuscleResponseDto } from './workout-muscle.response.dto';
import { WorkoutRecordResponseDto } from './workout-record.response.dto';
import { WorkoutTimingResponseDto } from './workout-timing.response.dto';
import { WorkoutTonnageRecordResponseDto } from './workout-tonnage-record.response.dto';

export class WorkoutSummaryResponseDto {
  @ApiProperty()
  workoutId: number;

  @ApiProperty()
  complexName: string;

  @ApiProperty({ enum: ['IN_PROGRESS', 'FINISHED', 'AUTO_CLOSED'] })
  status: 'IN_PROGRESS' | 'FINISHED' | 'AUTO_CLOSED';

  @ApiProperty({ description: 'Длительность, мин' })
  minutes: number;

  @ApiProperty({ description: 'Сделано упражнений' })
  exercisesDone: number;

  @ApiProperty()
  exercisesTotal: number;

  @ApiProperty({ description: 'Записано подходов' })
  sets: number;

  @ApiProperty({ description: 'Поднято за тренировку, кг (вес × повторы)' })
  tonnage: number;

  @ApiProperty()
  currentStreak: number;

  @ApiProperty({ type: String, nullable: true })
  cardioName: string | null;

  @ApiProperty({ type: Number, nullable: true })
  cardioMinutes: number | null;

  @ApiProperty({
    type: [WorkoutMuscleResponseDto],
    description: 'Нагрузка по мышцам за эту тренировку; только нагруженные',
  })
  muscles: WorkoutMuscleResponseDto[];

  @ApiProperty({
    type: [WorkoutRecordResponseDto],
    description: 'Личные рекорды этой тренировки',
  })
  records: WorkoutRecordResponseDto[];

  @ApiProperty({
    type: WorkoutTonnageRecordResponseDto,
    nullable: true,
    description:
      'Рекорд тоннажа: больше, чем в любой прежней тренировке; null — не рекорд или сравнивать не с чем',
  })
  tonnageRecord: WorkoutTonnageRecordResponseDto | null;

  @ApiProperty({
    type: WorkoutTimingResponseDto,
    nullable: true,
    description: 'Разбивка времени; null — подходов со временем нет',
  })
  timing: WorkoutTimingResponseDto | null;

  @ApiProperty({
    type: WorkoutHealthResponseDto,
    nullable: true,
    description: 'Пульс и калории с часов; null — не подключены или не доехали',
  })
  health: WorkoutHealthResponseDto | null;
}
