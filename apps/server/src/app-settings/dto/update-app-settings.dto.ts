import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, Matches } from 'class-validator';

const VERSION_OR_EMPTY = /^(\d+\.\d+\.\d+)?$/;

export class UpdateAppSettingsDto {
  @ApiPropertyOptional({
    example: false,
    description: 'Показывать ли кнопки Telegram в мобильном приложении',
  })
  @IsOptional()
  @IsBoolean({ message: 'showTelegram должен быть true или false' })
  showTelegram?: boolean;

  @ApiPropertyOptional({ example: '1.0.6' })
  @IsOptional()
  @Matches(VERSION_OR_EMPTY, { message: 'Версия вида 1.2.3 или пусто' })
  latestVersion?: string;

  @ApiPropertyOptional({ example: '1.0.0' })
  @IsOptional()
  @Matches(VERSION_OR_EMPTY, { message: 'Версия вида 1.2.3 или пусто' })
  minVersion?: string;
}
