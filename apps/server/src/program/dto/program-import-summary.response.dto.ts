import { ApiProperty } from '@nestjs/swagger';

export class ProgramImportSummaryResponseDto {
  @ApiProperty({ description: 'Упражнений с новым планом или заменённых' })
  changed: number;

  @ApiProperty({ description: 'Упражнений добавится' })
  added: number;

  @ApiProperty({ description: 'Упражнений уйдёт' })
  removed: number;

  @ApiProperty({ description: 'Тренировок добавится' })
  complexesAdded: number;

  @ApiProperty({ description: 'Тренировок уйдёт' })
  complexesRemoved: number;
}
