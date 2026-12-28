import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { EmailAuthService } from '@/auth/email-auth.service';
import { VerificationCodeService } from '@/auth/verification-code.service';
import { BotSender, msg } from '@/bot';
import { Prisma, VerificationCodeType } from '@/generated/prisma/client';
import { MailService } from '@/mail/mail.service';

import { LinkEmailConfirmDto } from './dto/link-email-confirm.dto';

const TAKEN = 'Эта почта уже используется другим аккаунтом.';
const ALREADY = 'К аккаунту уже привязана почта. Сначала отвяжи её.';

/**
 * Брошенная регистрация: почту не подтвердили, а значит токен не выдавали и данных нет.
 * Остальные условия — страховка для строк, заведённых админом: такие с данными не стираются.
 */
const ABANDONED = {
  emailVerified: false,
  telegramId: null,
  maxId: null,
  vkId: null,
  isPlatformAdmin: false,
  orgMemberships: { none: {} },
  ownedOrganizations: { none: {} },
  sportProfile: { is: null },
  workouts: { none: {} },
  programs: { none: {} },
} satisfies Prisma.UserWhereInput;

/** Почта как способ входа у уже существующего аккаунта: привязка по коду из письма и отвязка. */
@Injectable()
export class LinkEmailService {
  private readonly logger = new Logger(`🔗 ${LinkEmailService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly codes: VerificationCodeService,
    private readonly mail: MailService,
    private readonly auth: EmailAuthService,
    private readonly sender: BotSender,
  ) {}

  // ── Привязка ────────────────────────────────────────────────────────────

  /** Код уходит на адрес; в User почта попадёт только после подтверждения — чужой адрес не занять. */
  public async requestCode(userId: number, email: string): Promise<void> {
    const [user, holder] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, emailVerified: true },
      }),
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
    ]);
    if (user?.email && user.emailVerified) throw new ConflictException(ALREADY);
    const taken =
      !!holder &&
      holder.id !== userId &&
      !(await this.prisma.user.count({
        where: { id: holder.id, ...ABANDONED },
      }));
    if (taken) {
      this.logger.warn(`Привязка занятой почты: userId=${userId}`);
      throw new ConflictException(TAKEN);
    }

    const code = await this.codes.createCode(
      userId,
      VerificationCodeType.EMAIL_LINK,
      email,
    );
    if (!(await this.mail.sendVerificationEmail(email, code)))
      throw new BadRequestException(
        'Не удалось отправить письмо. Попробуй ещё раз чуть позже.',
      );
    this.logger.log(`Код привязки почты отправлен: userId=${userId}`);
  }

  public async confirm(
    userId: number,
    dto: LinkEmailConfirmDto,
  ): Promise<void> {
    // До проверки кода: иначе код сгорел бы на отказе из-за пароля
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    if (!current?.passwordHash && !dto.password)
      throw new BadRequestException(
        'Придумай пароль — без него по почте не войти.',
      );

    const email = await this.codes.verifyCode(
      userId,
      VerificationCodeType.EMAIL_LINK,
      dto.code,
    );
    if (!email) throw new BadRequestException('Код недействителен или истёк');

    const passwordHash = dto.password
      ? await this.auth.hashPassword(dto.password)
      : undefined;
    try {
      const [released] = await this.prisma.$transaction([
        // Владение ящиком доказано — брошенная регистрация на него больше его не держит
        this.prisma.user.deleteMany({
          where: { email, id: { not: userId }, ...ABANDONED },
        }),
        this.prisma.user.update({
          // Подтверждённую почту поверх не меняем: сначала отвязка
          where: {
            id: userId,
            OR: [{ email: null }, { emailVerified: false }],
          },
          data: { email, emailVerified: true, passwordHash },
        }),
      ]);
      if (released.count)
        this.logger.warn(
          `Стёрта брошенная регистрация на привязываемую почту: userId=${userId}`,
        );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') throw new ConflictException(TAKEN);
        if (error.code === 'P2025') throw new ConflictException(ALREADY);
      }
      throw error;
    }
    this.logger.log(`Почта привязана: userId=${userId}`);
    await this.notifyLinked(userId, email);
  }

  // ── Отвязка ─────────────────────────────────────────────────────────────

  /**
   * Версия токена растёт — кто входил по паролю, теряет сессию; текущему клиенту отдаём новый токен.
   * @param byMessenger запрос подписан мессенджером: это уже доказательство владения, пароль не спрашиваем —
   * иначе хозяин аккаунта не снял бы чужую почту, пароля от которой не знает.
   */
  public async unlink(
    userId: number,
    byMessenger: boolean,
    currentPassword?: string,
  ): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, passwordHash: true },
    });
    if (!user?.email) throw new BadRequestException('Почта не привязана.');
    // Как при удалении аккаунта: одного украденного токена, чтобы сменить вход, недостаточно
    if (!byMessenger)
      await this.auth.verifyCurrentPasswordOrNone(user, currentPassword);

    let accessToken: string;
    try {
      const [updated] = await this.prisma.$transaction([
        this.prisma.user.update({
          where: {
            id: userId,
            AND: { email: { not: null } },
            OR: [
              { telegramId: { not: null } },
              { maxId: { not: null } },
              { vkId: { not: null } },
            ],
          },
          data: {
            email: null,
            passwordHash: null,
            emailVerified: false,
            tokenVersion: { increment: 1 },
          },
        }),
        // Выданные на прежний адрес коды не должны пережить отвязку
        this.prisma.verificationCode.deleteMany({ where: { userId } }),
      ]);
      ({ accessToken } = await this.auth.buildAuthResponse(updated));
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      )
        throw new BadRequestException(
          'Это единственный способ входа. Сначала привяжи мессенджер.',
        );
      throw error;
    }
    this.logger.log(`Почта отвязана: userId=${userId}`);
    return accessToken;
  }

  // ── Уведомления ─────────────────────────────────────────────────────────

  /** Сигнал во все мессенджеры аккаунта: если почту привязал не хозяин, он об этом узнает. */
  private async notifyLinked(userId: number, email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;
    const message = msg(
      `К твоему аккаунту привязана почта ${email}.\nЕсли это был не ты — отвяжи её: Настройки → Способы входа.`,
    );
    const channels = (['TELEGRAM', 'MAX'] as const).filter((channel) =>
      channel === 'TELEGRAM' ? user.telegramId : user.maxId,
    );
    await Promise.all(
      channels.map((channel) =>
        this.sender.sendVia(channel, user, message).catch((error: unknown) => {
          this.logger.warn(
            `Уведомление о почте не ушло: userId=${userId}, ${channel}: ${error instanceof Error ? error.message : String(error)}`,
          );
        }),
      ),
    );
  }
}
