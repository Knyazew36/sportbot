import { ApiProperty } from '@nestjs/swagger';

export class VkIdSessionResponseDto {
  @ApiProperty()
  accessToken!: string;
}
