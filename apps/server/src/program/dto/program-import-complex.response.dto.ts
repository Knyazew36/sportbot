import { ApiProperty } from '@nestjs/swagger';

import { ProgramImportExerciseResponseDto } from './program-import-exercise.response.dto';

export const IMPORT_COMPLEX_STATUSES = [
  'same',
  'changed',
  'added',
  'removed',
] as const;
export type ImportComplexStatus = (typeof IMPORT_COMPLEX_STATUSES)[number];

export class ProgramImportComplexResponseDto {
  @ApiProperty({
    enum: IMPORT_COMPLEX_STATUSES,
    enumName: 'ImportComplexStatus',
  })
  status: ImportComplexStatus;

  @ApiProperty({ description: 'Название: у переименованного — новое' })
  name: string;

  @ApiProperty({
    type: [String],
    description:
      'Правки самого комплекса: переименование, разминка, порядок упражнений',
  })
  changes: string[];

  @ApiProperty({ type: [ProgramImportExerciseResponseDto] })
  exercises: ProgramImportExerciseResponseDto[];
}
