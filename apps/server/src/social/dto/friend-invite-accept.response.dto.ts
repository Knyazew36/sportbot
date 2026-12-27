import { ApiProperty } from '@nestjs/swagger';

export class FriendInviteAcceptResponseDto {
  @ApiProperty({ description: 'userId нового друга' })
  friendId: number;
}
