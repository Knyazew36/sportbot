import { ApiProperty } from '@nestjs/swagger';

export class AdminVariantGroupResponseDto {
  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Сколько упражнений в группе' })
  count: number;
}
