import { ApiProperty } from '@nestjs/swagger';

export class WorkoutHealthResponseDto {
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Средний пульс, уд/мин',
  })
  heartRateAvg: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Максимальный пульс, уд/мин',
  })
  heartRateMax: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Калории по часам, ккал',
  })
  calories: number | null;
}
