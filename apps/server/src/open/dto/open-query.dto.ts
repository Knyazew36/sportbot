import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

export class OpenQueryDto {
  @ApiPropertyOptional({
    description: 'Куда вести: fr_<код приглашения> или ps_<токен программы>',
  })
  @IsOptional()
  @Matches(/^(fr|ps)_[A-Za-z0-9_-]{1,64}$/, { message: 'Ссылка повреждена.' })
  to?: string;
}
