import { ApiProperty } from '@nestjs/swagger';

export class AppSettingsResponseDto {
  @ApiProperty({
    example: false,
    description: 'Показывать ли кнопки Telegram в мобильном приложении',
  })
  showTelegram: boolean;

  @ApiProperty({
    example: '1.0.6',
    description: 'Последняя версия в сторе: старше — баннер. Пусто — выключен',
  })
  latestVersion: string;

  @ApiProperty({
    example: '1.0.0',
    description: 'Версии ниже блокируются. Пусто — никого',
  })
  minVersion: string;
}
