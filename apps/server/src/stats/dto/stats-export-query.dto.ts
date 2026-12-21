import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export const EXPORT_PERIODS = ['1m', '3m'] as const;

export class StatsExportQueryDto {
  @ApiProperty({
    enum: EXPORT_PERIODS,
    enumName: 'ExportPeriod',
    description: 'Период выгрузки: месяц или три',
  })
  @IsIn(EXPORT_PERIODS, { message: 'Период — 1m или 3m' })
  period: (typeof EXPORT_PERIODS)[number];
}
