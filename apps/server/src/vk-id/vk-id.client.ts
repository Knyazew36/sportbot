import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ENTITY_EMOJI } from '@/common/utils/log-emoji';

const VK_ID_URL = 'https://id.vk.ru/oauth2';
const TIMEOUT_MS = 10_000;

export type VkIdProfile = {
  id: number;
  first_name?: string;
  last_name?: string;
};

type TokenResponse = {
  access_token?: string;
  user_id?: number;
  error?: string;
  error_description?: string;
};

/** HTTP-запросы к VK ID: обмен кода на токен и имя пользователя. Токены VK не храним и не логируем */
@Injectable()
export class VkIdClient {
  private readonly logger = new Logger(`${ENTITY_EMOJI.auth} ${VkIdClient.name}`);

  constructor(private readonly config: ConfigService) {}

  // ── Запросы ─────────────────────────────────────────────────────────────

  public async fetchProfile(params: {
    clientId: string;
    code: string;
    codeVerifier: string;
    deviceId: string;
    state: string;
  }): Promise<VkIdProfile> {
    const { clientId, code, codeVerifier, deviceId, state } = params;
    const serviceToken = this.config.get<string>('VKID_SERVICE_TOKEN');

    const token = await this.post<TokenResponse>('auth', {
      grant_type: 'authorization_code',
      client_id: clientId,
      // Тот же адрес, что SDK собирает из manifest placeholders приложения
      redirect_uri: `vk${clientId}://vk.ru/blank.html`,
      code,
      code_verifier: codeVerifier,
      device_id: deviceId,
      state,
      ...(serviceToken && { service_token: serviceToken }),
    });
    if (!token?.access_token || !token.user_id) {
      this.logger.warn(
        `VK ID отклонил код: ${token?.error ?? 'пустой ответ'} ${token?.error_description ?? ''}`,
      );
      throw new UnauthorizedException('VK не подтвердил вход, попробуйте ещё раз');
    }

    // Имя — приятное дополнение: без него вход всё равно состоится
    const info = await this.post<{ user?: { first_name?: string; last_name?: string } }>('user_info', {
      client_id: clientId,
      access_token: token.access_token,
    });
    if (!info?.user) this.logger.warn(`VK ID не отдал профиль: vkId=${token.user_id}`);

    return {
      id: Number(token.user_id),
      first_name: info?.user?.first_name,
      last_name: info?.user?.last_name,
    };
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  private async post<T>(path: string, body: Record<string, string>): Promise<T | null> {
    try {
      const res = await fetch(`${VK_ID_URL}/${path}`, {
        method: 'POST',
        body: new URLSearchParams(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      this.logger.debug(`VK ID ${path}: HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (error) {
      this.logger.error(`VK ID ${path} недоступен`, error instanceof Error ? error.stack : undefined);
      return null;
    }
  }
}
