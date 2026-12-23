import { ApiProperty } from '@nestjs/swagger';

export class LinkEmailCodeResponseDto {
  @ApiProperty({ description: 'Куда ушёл код; действует 15 минут' })
  email: string;
}
