import { Injectable, Logger } from '@nestjs/common';

import { ENTITY_EMOJI } from '@/common/utils/log-emoji';

import { MOBILE_MIN_VERSION } from './app-version.constants';
import { AppVersionResponseDto } from './dto/app-version.response.dto';

@Injectable()
export class AppVersionService {
  private readonly logger = new Logger(
    `${ENTITY_EMOJI.appVersion} ${AppVersionService.name}`,
  );

  // ── Версии ─────────────────────────────────────────────────────────────────

  public get(): AppVersionResponseDto {
    this.logger.debug(`Запрошена минимальная версия: ${MOBILE_MIN_VERSION}`);
    return { min: MOBILE_MIN_VERSION };
  }
}
