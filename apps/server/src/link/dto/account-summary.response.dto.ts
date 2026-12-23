import { ApiProperty } from '@nestjs/swagger';

export class AccountSummaryResponseDto {
  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Первый запуск закончен' })
  onboarded: boolean;

  @ApiProperty()
  workouts: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Дата первой тренировки',
  })
  since: string | null;

  @ApiProperty()
  programs: number;

  @ApiProperty()
  friends: number;

  @ApiProperty({ description: 'Текущая серия' })
  streak: number;

  @ApiProperty({ description: 'Терять нечего' })
  empty: boolean;
}
