import { ApiProperty } from '@nestjs/swagger';

export class WorkoutMuscleResponseDto {
  @ApiProperty({ description: 'Код мышцы справочника' })
  code: string;

  @ApiProperty()
  name: string;

  @ApiProperty({
    description: 'Подходов за тренировку: основная — 1, вспомогательная — 0,5',
  })
  sets: number;
}
