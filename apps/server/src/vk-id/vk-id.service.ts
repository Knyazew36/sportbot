import { createHash, randomBytes } from 'crypto';

import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ENTITY_EMOJI } from '@/common/utils/log-emoji';
import { AppMessengerAccountsService } from '@/messengers/adapters/app-messenger-accounts.service';
import { VkTokenStore } from '@/messengers/vk/deeplink/vk-token-store';
import { PrismaService } from 'prisma/prisma.service';

import { CompleteVkIdDto } from './dto/complete-vk-id.dto';
import { VkIdClient, VkIdProfile } from './vk-id.client';

/** Столько живёт код авторизации VK ID */
const ATTEMPT_TTL_MS = 10 * 60 * 1000;

/**
 * Вход из мобильного приложения через VK ID SDK. code_verifier не покидает сервер: приложение
 * получает только challenge, поэтому перехваченный код без сервера ни на что не обменять.
 * Аккаунт — по тому же User.vkId, что у VK-бота и мини-приложения
 */
@Injectable()
export class VkIdService {
  private readonly logger = new Logger(`${ENTITY_EMOJI.auth} ${VkIdService.name}`);
  private readonly attempts = new VkTokenStore<{ codeVerifier: string }>(ATTEMPT_TTL_MS);

  constructor(
    private readonly config: ConfigService,
    private readonly client: VkIdClient,
    private readonly prisma: PrismaService,
    private readonly accounts: AppMessengerAccountsService,
  ) {}

  // ── Вход ────────────────────────────────────────────────────────────────

  public start(): { state: string; codeChallenge: string } {
    this.clientId();
    const codeVerifier = randomBytes(48).toString('base64url');
    const { token: state } = this.attempts.create({ codeVerifier });
    this.logger.log('Начат вход через VK ID');
    return { state, codeChallenge: createHash('sha256').update(codeVerifier).digest('base64url') };
  }

  public async complete(dto: CompleteVkIdDto): Promise<{ accessToken: string }> {
    const clientId = this.clientId();
    const attempt = this.attempts.consume(dto.state);
    if (!attempt) throw new BadRequestException('Вход устарел, начните заново');

    const profile = await this.client.fetchProfile({
      clientId,
      code: dto.code,
      codeVerifier: attempt.codeVerifier,
      deviceId: dto.deviceId,
      state: dto.state,
    });
    const user = await this.saveUser(profile);
    this.logger.log(`Вход через VK ID: userId=${user.id}`);
    return { accessToken: this.accounts.issueWebSession(user).accessToken };
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  private saveUser(profile: VkIdProfile) {
    const vkData = { ...profile };
    return this.prisma.user.upsert({
      where: { vkId: String(profile.id) },
      // Имя существующего аккаунта не трогаем: пользователь мог поменять его в приложении
      update: { vkData },
      create: {
        vkId: String(profile.id),
        vkData,
        name: profile.first_name,
        lastName: profile.last_name,
        consentAt: new Date(),
      },
    });
  }

  private clientId(): string {
    const clientId = this.config.get<string>('VKID_CLIENT_ID');
    if (!clientId) throw new ServiceUnavailableException('Вход через VK пока не настроен');
    return clientId;
  }
}
