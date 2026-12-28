import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsISO8601, IsOptional, ValidateIf } from 'class-validator';

export class UpdateFastDto {
  @ApiPropertyOptional({ description: 'Начало (ISO)' })
  @IsOptional()
  @IsISO8601({}, { message: 'Время в формате ISO' })
  startedAt?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: 'Конец (ISO); null — голодание снова идёт',
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsISO8601({}, { message: 'Время в формате ISO' })
  endedAt?: string | null;

  @ApiPropertyOptional({ description: 'Не считать отрезок в серию' })
  @IsOptional()
  @IsBoolean()
  skipped?: boolean;
}
