import { ApiProperty } from '@nestjs/swagger';

export class UserBlockResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ description: 'Заблокированный пользователь' })
  userId: number;

  @ApiProperty()
  displayName: string;

  @ApiProperty()
  createdAt: Date;
}
