import { ApiProperty } from '@nestjs/swagger';

export class NewsResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  text: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  finishedAt: Date | null;

  @ApiProperty({ description: 'Получателей всего' })
  total: number;

  @ApiProperty()
  sent: number;

  @ApiProperty()
  failed: number;
}

export class NewsAudienceResponseDto {
  @ApiProperty({ description: 'Сколько людей получит новость' })
  total: number;

  @ApiProperty({ description: 'Отписались от новостей' })
  unsubscribed: number;
}
