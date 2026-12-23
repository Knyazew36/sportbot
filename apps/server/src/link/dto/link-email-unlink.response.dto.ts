import { ApiPropertyOptional } from '@nestjs/swagger';

import { LinkStateResponseDto } from './link-state.response.dto';

export class LinkEmailUnlinkResponseDto extends LinkStateResponseDto {
  @ApiPropertyOptional({
    description:
      'Новый токен взамен прежних; мини-приложение (initData) его не использует',
  })
  accessToken?: string;
}
