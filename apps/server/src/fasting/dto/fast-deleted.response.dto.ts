import { ApiProperty } from '@nestjs/swagger';

export class FastDeletedResponseDto {
  @ApiProperty({ description: 'uuid удалённой записи' })
  clientId: string;
}
