import { ApiProperty } from '@nestjs/swagger';

export class AdminUserResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  displayName: string;

  @ApiProperty({ type: String, nullable: true })
  telegramId: string | null;

  @ApiProperty({ type: String, nullable: true })
  maxId: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: '@ник в мессенджере',
  })
  username: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Ссылка на профиль; только Telegram — в MAX по нику её нет',
  })
  telegramUrl: string | null;

  @ApiProperty()
  blocked: boolean;

  @ApiProperty({ description: 'Первый запуск пройден' })
  onboarded: boolean;

  @ApiProperty()
  isAdmin: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({
    type: Date,
    nullable: true,
    description: 'Начало последней тренировки с записанными подходами',
  })
  lastActiveAt: Date | null;

  @ApiProperty({
    description: 'Тренировок с записанными подходами за 30 дней',
  })
  workouts30: number;
}
