import { ApiProperty } from '@nestjs/swagger';

import { ProgramImportComplexResponseDto } from './program-import-complex.response.dto';
import { ProgramImportSummaryResponseDto } from './program-import-summary.response.dto';

export class ProgramImportReportResponseDto {
  @ApiProperty()
  programId: number;

  @ApiProperty()
  programName: string;

  @ApiProperty({ description: 'План отличается от текущей программы' })
  hasChanges: boolean;

  @ApiProperty({ type: ProgramImportSummaryResponseDto })
  summary: ProgramImportSummaryResponseDto;

  @ApiProperty({
    type: [ProgramImportComplexResponseDto],
    description: 'Тренировки в новом порядке, удаляемые — в конце',
  })
  complexes: ProgramImportComplexResponseDto[];

  @ApiProperty({
    type: [String],
    description: 'На что посмотреть перед применением; не мешают применить',
  })
  warnings: string[];

  @ApiProperty({
    type: [String],
    description: 'Ошибки плана: пока они есть, применить нельзя',
  })
  errors: string[];

  @ApiProperty({ description: 'Изменения записаны (ответ apply)' })
  applied: boolean;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Резервная копия программы до импорта; есть только после apply',
  })
  backupProgramId: number | null;
}
