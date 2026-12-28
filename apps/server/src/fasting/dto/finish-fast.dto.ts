import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class FinishFastDto {
  @ApiPropertyOptional({ description: 'Когда поел (ISO); без поля — сейчас' })
  @IsOptional()
  @IsISO8601({}, { message: 'Время в формате ISO' })
  endedAt?: string;
}
