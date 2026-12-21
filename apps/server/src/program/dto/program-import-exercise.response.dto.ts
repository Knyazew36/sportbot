import { ApiProperty } from '@nestjs/swagger';

export const IMPORT_EXERCISE_STATUSES = [
  'same',
  'changed',
  'replaced',
  'added',
  'removed',
] as const;
export type ImportExerciseStatus = (typeof IMPORT_EXERCISE_STATUSES)[number];

export class ProgramImportExerciseResponseDto {
  @ApiProperty({
    enum: IMPORT_EXERCISE_STATUSES,
    enumName: 'ImportExerciseStatus',
    description:
      'same — без изменений; changed — другой план; replaced — другое упражнение; added; removed',
  })
  status: ImportExerciseStatus;

  @ApiProperty({ description: 'Название: у заменённого — новое' })
  name: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'Как сейчас: «3 × 8–12 · 80 кг»; у заменённого — с прежним названием; null — упражнения не было',
  })
  before: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Как станет; null — упражнение уйдёт',
  })
  after: string | null;
}
