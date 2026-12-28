import { ApiProperty } from '@nestjs/swagger';

export class FastResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty({
    description: 'uuid записи: по нему запись находят и приложение, и синк',
  })
  clientId: string;

  @ApiProperty({ example: '2026-12-27T17:00:00.000Z' })
  startedAt: string;

  @ApiProperty({ type: String, nullable: true, description: 'null — идёт' })
  endedAt: string | null;

  @ApiProperty({ example: 960, description: 'Цель на момент старта, мин' })
  targetMinutes: number;

  @ApiProperty({ description: 'Не считать: в серию отрезок не идёт' })
  skipped: boolean;
}
