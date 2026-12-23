import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

export class LinkCodeDto {
  @ApiPropertyOptional({
    enum: ['TELEGRAM', 'MAX'],
    description: 'Что привязываем; без значения — первый непривязанный',
  })
  @IsOptional()
  @IsIn(['TELEGRAM', 'MAX'])
  channel?: 'TELEGRAM' | 'MAX';
}
