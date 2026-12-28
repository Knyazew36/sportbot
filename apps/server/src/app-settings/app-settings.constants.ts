import { AppSettingsResponseDto } from './dto/app-settings.response.dto';

/** Пока админ ничего не менял. Telegram скрыт: сборка в сторе не должна показать его по умолчанию (149-ФЗ) */
export const APP_SETTINGS_DEFAULTS: AppSettingsResponseDto = {
  showTelegram: false,
  latestVersion: '',
  minVersion: '',
};

/** Настройки лежат одной строкой */
export const APP_SETTINGS_ID = 1;
