import { ApiProperty } from '@nestjs/swagger';

export class DayComplexBriefResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  exerciseCount: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Основной комплекс, чьим вариантом является этот; null — основной',
  })
  variantOfId: number | null;

  @ApiProperty({ description: 'Следующий по очереди' })
  isNext: boolean;
}
