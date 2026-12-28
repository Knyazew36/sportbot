import { Injectable, Logger } from '@nestjs/common';

import { AppSettingsService } from '@/app-settings/app-settings.service';
import { ENTITY_EMOJI } from '@/common/utils/log-emoji';

import { AppVersionResponseDto } from './dto/app-version.response.dto';

@Injectable()
export class AppVersionService {
  private readonly logger = new Logger(
    `${ENTITY_EMOJI.appVersion} ${AppVersionService.name}`,
  );

  constructor(private readonly appSettings: AppSettingsService) {}

  // ── Версии ─────────────────────────────────────────────────────────────────

  // Для сборок, которые ещё не читают /app-settings: порог тот же, из админки
  public async get(): Promise<AppVersionResponseDto> {
    const { minVersion } = await this.appSettings.get();
    const min = minVersion || '0.0.0';
    this.logger.debug(`Запрошена минимальная версия: ${min}`);
    return { min };
  }
}
