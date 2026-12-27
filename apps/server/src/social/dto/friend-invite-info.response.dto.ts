import { ApiProperty } from '@nestjs/swagger';

export class FriendInviteInfoResponseDto {
  @ApiProperty({ description: 'Кто зовёт в друзья' })
  senderName: string;

  @ApiProperty({ description: 'Это своё же приглашение' })
  own: boolean;
}
