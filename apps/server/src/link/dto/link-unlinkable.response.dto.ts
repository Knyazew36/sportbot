import { ApiProperty } from '@nestjs/swagger';

export class LinkUnlinkableResponseDto {
  @ApiProperty()
  email: boolean;

  @ApiProperty()
  telegram: boolean;

  @ApiProperty()
  max: boolean;
}
