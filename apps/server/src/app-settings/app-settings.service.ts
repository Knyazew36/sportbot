import { Injectable, Logger } from '@nestjs/common';

import { ENTITY_EMOJI } from '@/common/utils/log-emoji';

import { PrismaService } from 'prisma/prisma.service';

import { APP_SETTINGS_DEFAULTS, APP_SETTINGS_ID } from './app-settings.constants';
import { AppSettingsResponseDto } from './dto/app-settings.response.dto';
import { UpdateAppSettingsDto } from './dto/update-app-settings.dto';

@Injectable()
export class AppSettingsService {
  private readonly logger = new Logger(
    `${ENTITY_EMOJI.appSettings} ${AppSettingsService.name}`,
  );

  constructor(private readonly prisma: PrismaService) {}

  // ── Настройки ──────────────────────────────────────────────────────────────

  public async get(): Promise<AppSettingsResponseDto> {
    const settings = await this.read();
    this.logger.debug(`Отданы настройки: ${JSON.stringify(settings)}`);
    return settings;
  }

  public async update(
    dto: UpdateAppSettingsDto,
  ): Promise<AppSettingsResponseDto> {
    const data = { ...(await this.read()), ...dto };
    await this.prisma.appSettings.upsert({
      where: { id: APP_SETTINGS_ID },
      create: { id: APP_SETTINGS_ID, data },
      update: { data },
    });
    this.logger.log(`Настройки изменены: ${JSON.stringify(dto)}`);
    return data;
  }

  // ── Чтение ─────────────────────────────────────────────────────────────────

  // Умолчания подставляются при чтении: новый флаг работает и на старой строке
  private async read(): Promise<AppSettingsResponseDto> {
    const row = await this.prisma.appSettings.findUnique({
      where: { id: APP_SETTINGS_ID },
    });
    return {
      ...APP_SETTINGS_DEFAULTS,
      ...(row?.data as Partial<AppSettingsResponseDto> | undefined),
    };
  }
}
