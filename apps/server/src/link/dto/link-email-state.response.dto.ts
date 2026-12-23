import { ApiProperty } from '@nestjs/swagger';

export class LinkEmailStateResponseDto {
  @ApiProperty()
  address: string;

  @ApiProperty()
  verified: boolean;

  @ApiProperty({ description: 'Пароль задан — войти по почте можно сразу' })
  hasPassword: boolean;
}
