import { ApiProperty } from '@nestjs/swagger';

import { LinkEmailStateResponseDto } from './link-email-state.response.dto';
import { LinkUnlinkableResponseDto } from './link-unlinkable.response.dto';

const CHANNELS = ['TELEGRAM', 'MAX'];

export class LinkStateResponseDto {
  @ApiProperty({
    enum: CHANNELS,
    isArray: true,
    description: 'Привязанные мессенджеры',
  })
  linked: ('TELEGRAM' | 'MAX')[];

  @ApiProperty({
    enum: CHANNELS,
    isArray: true,
    description: 'Куда бот пишет сам; пусто — не выбрано (пишет в Telegram)',
  })
  notify: ('TELEGRAM' | 'MAX')[];

  @ApiProperty({
    enum: CHANNELS,
    isArray: true,
    description: 'В каких мессенджерах подключён бот',
  })
  available: ('TELEGRAM' | 'MAX')[];

  @ApiProperty({
    type: LinkEmailStateResponseDto,
    nullable: true,
    description: 'Почта аккаунта; null — не привязана',
  })
  email: LinkEmailStateResponseDto | null;

  @ApiProperty({
    type: LinkUnlinkableResponseDto,
    description: 'Что можно отвязать: последний способ входа — нельзя',
  })
  canUnlink: LinkUnlinkableResponseDto;
}
