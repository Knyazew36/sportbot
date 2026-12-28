import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from 'prisma/prisma.service';

import {
  BOT_CHANNEL_TITLE,
  BotChannelKey,
  botStartLink,
  otherBotChannel,
} from '@/bot';
import { AccountLinkCode, Prisma, User } from '@/generated/prisma/client';
import { ProfileService } from '@/profile/profile.service';
import { UploadService } from '@/upload/upload.service';

import { LinkMergeService } from './link-merge.service';

const CODE_TTL_MS = 15 * 60 * 1000;

export const LINK_EXPIRED =
  'Ссылка привязки устарела или уже использована. Запроси новую: Настройки → Способы входа.';

/** Где у User лежит аккаунт мессенджера и с чего начинаются его маркеры диалога в User.data. */
const COLUMNS = {
  TELEGRAM: { id: 'telegramId', markers: 'telegramDialog' },
  MAX: { id: 'maxId', markers: 'maxDialog' },
} as const;

/** Чей аккаунт остаётся: того, кто создал ссылку, или того, кто её открыл. */
export type LinkSide = 'owner' | 'visitor';

export interface AccountSummary {
  name: string;
  onboarded: boolean;
  workouts: number;
  /** Дата первой тренировки. */
  since: Date | null;
  programs: number;
  friends: number;
  streak: number;
  /** Терять нечего: первый запуск не закончен либо нет ни тренировок, ни программ, ни веса, ни друзей. */
  empty: boolean;
}

export interface LinkState {
  linked: BotChannelKey[];
  notify: BotChannelKey[];
  email: { address: string; verified: boolean; hasPassword: boolean } | null;
  canUnlink: { email: boolean; telegram: boolean; max: boolean };
}

export interface LinkResult {
  /** Выживший аккаунт — со способами входа обоих. */
  keeper: User;
  onboarded: boolean;
}

const CHANNELS = ['TELEGRAM', 'MAX'] as const;

/** Что можно отвязать: хотя бы один способ входа обязан остаться. */
const unlinkable = (
  user: Pick<
    User,
    'telegramId' | 'maxId' | 'vkId' | 'email' | 'emailVerified' | 'passwordHash'
  >,
): LinkState['canUnlink'] => {
  // Без пароля по почте не войти — такая почта способом входа не считается
  const emailLogin =
    !!user.email && user.emailVerified && !!user.passwordHash;
  return {
    email: !!user.email && !!(user.telegramId || user.maxId || user.vkId),
    telegram: !!user.telegramId && !!(user.maxId || user.vkId || emailLogin),
    max: !!user.maxId && !!(user.telegramId || user.vkId || emailLogin),
  };
};

const asRecord = (data: unknown): Record<string, unknown> =>
  data && typeof data === 'object' && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : {};

/** Маркеры диалога одного мессенджера (own) либо всё остальное из User.data. */
const pickData = (
  data: unknown,
  channel: BotChannelKey,
  own: boolean,
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(asRecord(data)).filter(
      ([key]) => key.startsWith(COLUMNS[channel].markers) === own,
    ),
  );

/**
 * Способы входа одного аккаунта: мессенджеры, VK и почта (Б15а). Если данные есть в обоих аккаунтах,
 * записи второго переезжают к выжившему (LinkMergeService), пустая оболочка второго стирается.
 */
@Injectable()
export class LinkService {
  private readonly logger = new Logger(`🔗 ${LinkService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly profiles: ProfileService,
    private readonly uploads: UploadService,
    private readonly merger: LinkMergeService,
  ) {}

  // ── Код привязки ────────────────────────────────────────────────────────

  /** Новый одноразовый код под мессенджер, который привязываем; прежние коды пользователя гаснут. */
  public async createCode(
    userId: number,
    channel: BotChannelKey,
  ): Promise<string> {
    const code = randomBytes(9).toString('base64url');
    await this.prisma.$transaction([
      this.prisma.accountLinkCode.deleteMany({ where: { userId } }),
      this.prisma.accountLinkCode.create({
        data: {
          code,
          userId,
          channel,
          expiresAt: new Date(Date.now() + CODE_TTL_MS),
        },
      }),
    ]);
    this.logger.log(`Код привязки ${channel} создан: userId=${userId}`);
    return code;
  }

  public findCode(
    code: string,
  ): Promise<(AccountLinkCode & { user: User }) | null> {
    return this.prisma.accountLinkCode.findFirst({
      where: { code, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
  }

  public async cancel(code: string): Promise<void> {
    await this.prisma.accountLinkCode.deleteMany({ where: { code } });
  }

  // ── Проверки ────────────────────────────────────────────────────────────

  /**
   * Почему эту пару аккаунтов связать нельзя; null — можно.
   * @param owner кто создал ссылку
   * @param visitor кто её открыл
   * @param target мессенджер, под который выдана ссылка
   * @param here мессенджер, в котором её открыли
   */
  public refusal(
    owner: User,
    visitor: User,
    target: BotChannelKey,
    here: BotChannelKey,
  ): string | null {
    const title = BOT_CHANNEL_TITLE;
    const other = otherBotChannel(target);
    if (owner.id === visitor.id)
      return 'Этот мессенджер уже привязан к твоему аккаунту.';
    if (target !== here)
      return `Эта ссылка для ${title[target]} — открой её там.`;
    if (owner[COLUMNS[target].id])
      return `К аккаунту уже привязан другой ${title[target]}. Сначала отвяжи его: Настройки → Способы входа.`;
    // Переехать может и второй мессенджер открывшего — если у создавшего ссылку его нет
    if (visitor[COLUMNS[other].id] && owner[COLUMNS[other].id])
      return `Этот ${title[target]} уже привязан к другому ${title[other]}. Сначала отвяжи его: Настройки → Способы входа.`;
    if (owner.vkId && visitor.vkId)
      return 'К обоим аккаунтам привязаны разные профили VK — объединить их нельзя.';
    if (owner.email && visitor.email)
      return 'У обоих аккаунтов есть вход по почте — объединить их нельзя. Отвяжи почту у одного из них: Настройки → Способы входа.';
    return null;
  }

  public async summary(userId: number): Promise<AccountSummary> {
    const [profile, workouts, first, programs, weights, friends] =
      await Promise.all([
        this.prisma.sportProfile.findUnique({ where: { userId } }),
        this.prisma.workout.count({ where: { userId } }),
        this.prisma.workout.findFirst({
          where: { userId },
          orderBy: { date: 'asc' },
          select: { date: true },
        }),
        this.prisma.program.count({ where: { ownerId: userId } }),
        this.prisma.bodyWeight.count({ where: { userId } }),
        this.prisma.friendship.count({
          where: { OR: [{ userAId: userId }, { userBId: userId }] },
        }),
      ]);
    return {
      name: profile?.displayName ?? 'Без имени',
      onboarded: !!profile?.onboardedAt,
      workouts,
      since: first?.date ?? null,
      programs,
      friends,
      streak: profile?.currentStreak ?? 0,
      empty:
        !profile?.onboardedAt || workouts + programs + weights + friends === 0,
    };
  }

  // ── Привязка ────────────────────────────────────────────────────────────

  /**
   * Одной транзакцией: погасить код, перенести записи второго аккаунта к выжившему, отдать ему способы входа.
   * Бросает понятный пользователю отказ, если ссылка устарела или пара аккаунтов не подходит.
   */
  public async link(params: {
    code: string;
    visitorId: number;
    here: BotChannelKey;
    keep: LinkSide;
  }): Promise<LinkResult> {
    const { code, visitorId, here, keep } = params;
    const run = this.prisma.$transaction(async (tx) => {
      const link = await tx.accountLinkCode.findFirst({
        where: { code, expiresAt: { gt: new Date() } },
      });
      // Код гасится первым: второе нажатие «Привязать» упрётся сюда и ничего не сотрёт
      const burned = link
        ? await tx.accountLinkCode.deleteMany({ where: { id: link.id } })
        : { count: 0 };
      if (!link || !burned.count) throw new BadRequestException(LINK_EXPIRED);

      // passwordHash скрыт глобально, а вход по почте переезжает вместе с паролем
      const withHash = { passwordHash: false } as const;
      const owner = await tx.user.findUnique({
        where: { id: link.userId },
        omit: withHash,
      });
      const visitor = await tx.user.findUnique({
        where: { id: visitorId },
        omit: withHash,
      });
      if (!owner || !visitor) throw new BadRequestException(LINK_EXPIRED);
      const refusal = this.refusal(owner, visitor, link.channel, here);
      if (refusal) throw new BadRequestException(refusal);

      const [keeper, loser] =
        keep === 'owner' ? [owner, visitor] : [visitor, owner];
      // К выжившему переезжает то, чего у него нет. У аккаунта из приложения мессенджеров может не быть вовсе
      const moved = CHANNELS.filter(
        (c) => loser[COLUMNS[c].id] && !keeper[COLUMNS[c].id],
      );
      const movesEmail = !keeper.email && !!loser.email;
      const movesVk = !keeper.vkId && !!loser.vkId;
      if (loser.isPlatformAdmin) {
        this.logger.warn(
          `Отказ в привязке: проигравший — админ платформы, userId=${loser.id}`,
        );
        throw new ConflictException(
          'Второй аккаунт — администратора платформы, удалить его при привязке нельзя.',
        );
      }
      await this.merger.absorb(tx, keeper.id, loser.id);
      // Сначала стираем проигравшего: пока он жив, его email и id мессенджеров заняты (unique)
      const loserAvatar = await this.profiles.eraseUser(tx, loser.id);

      const identity: Prisma.UserUncheckedUpdateInput = {};
      let data: Record<string, unknown> = asRecord(keeper.data);
      for (const channel of moved) {
        if (channel === 'TELEGRAM') {
          identity.telegramId = loser.telegramId;
          identity.telegramData = loser.telegramData ?? Prisma.DbNull;
        } else {
          identity.maxId = loser.maxId;
          identity.maxData = loser.maxData ?? Prisma.DbNull;
        }
        // «Может ли бот писать» в переехавший мессенджер знает только проигравший
        data = {
          ...pickData(data, channel, false),
          ...pickData(loser.data, channel, true),
        };
      }
      const merged = await tx.user.update({
        where: { id: keeper.id },
        data: {
          ...identity,
          ...(movesVk && {
            vkId: loser.vkId,
            vkData: loser.vkData ?? Prisma.DbNull,
          }),
          ...(movesEmail && {
            email: loser.email,
            passwordHash: loser.passwordHash,
            emailVerified: loser.emailVerified,
            consentAt: keeper.consentAt ?? loser.consentAt,
          }),
          // Фото проигравшего достаётся выжившему, только если своего у того нет
          ...(!keeper.avatarPath && loserAvatar && { avatarPath: loserAvatar }),
          data: data as Prisma.InputJsonValue,
        },
      });
      // Куда писать, спросим заново: набор мессенджеров изменился
      await tx.sportProfile.updateMany({
        where: { userId: keeper.id },
        data: { notifyChannels: [] },
      });
      const profile = await tx.sportProfile.findUnique({
        where: { userId: keeper.id },
        select: { onboardedAt: true },
      });
      this.logger.log(
        `Аккаунты связаны: остался userId=${keeper.id}, стёрт userId=${loser.id}, переехало: ${[...moved, ...(movesVk ? ['VK'] : []), ...(movesEmail ? ['почта'] : [])].join(', ') || 'ничего'}`,
      );
      return {
        keeper: merged,
        onboarded: !!profile?.onboardedAt,
        orphanAvatar: keeper.avatarPath ? loserAvatar : null,
      };
      // Перенос большой истории не укладывается в стандартные 5 секунд
    }, { timeout: 60_000 });
    const result = await run.catch((error: unknown) => {
      // Организации держат пользователя без каскада: такой аккаунт стирать при привязке нельзя
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        this.logger.warn(
          `Привязка упёрлась в связанные записи: visitorId=${visitorId}`,
        );
        throw new ConflictException(
          'Второй аккаунт состоит в организации — удалить его при привязке нельзя.',
        );
      }
      throw error;
    });
    this.uploads.deleteByRelativePath(result.orphanAvatar);
    return { keeper: result.keeper, onboarded: result.onboarded };
  }

  // ── Приложение ──────────────────────────────────────────────────────────

  /** Мессенджеры, где бот подключён: в остальные привязать нельзя. */
  public available(): BotChannelKey[] {
    return (['TELEGRAM', 'MAX'] as const).filter(
      (channel) => !!botStartLink(channel, ''),
    );
  }

  /** Ссылка привязки мессенджера из приложения: открыть в нём и подтвердить в боте. */
  public async codeLink(
    userId: number,
    wanted?: BotChannelKey,
  ): Promise<{ channel: BotChannelKey; url: string }> {
    const { linked } = await this.state(userId);
    if (wanted && linked.includes(wanted))
      throw new BadRequestException(
        `${BOT_CHANNEL_TITLE[wanted]} уже привязан.`,
      );
    const channel = wanted ?? CHANNELS.find((c) => !linked.includes(c));
    if (!channel)
      throw new BadRequestException('Оба мессенджера уже привязаны.');
    const base = botStartLink(channel, 'ln_');
    if (!base)
      throw new BadRequestException(
        `Бот в ${BOT_CHANNEL_TITLE[channel]} не подключён.`,
      );
    const code = await this.createCode(userId, channel);
    return { channel, url: `${base}${code}` };
  }

  // ── Отвязка и доставка ──────────────────────────────────────────────────

  /** Способы входа, что из них можно отвязать и куда бот пишет сам (пусто — не выбрано). */
  public async state(userId: number): Promise<LinkState> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        telegramId: true,
        maxId: true,
        vkId: true,
        email: true,
        emailVerified: true,
        passwordHash: true,
        sportProfile: { select: { notifyChannels: true } },
      },
    });
    return {
      linked: CHANNELS.filter((channel) => !!user?.[COLUMNS[channel].id]),
      notify: user?.sportProfile?.notifyChannels ?? [],
      email: user?.email
        ? {
            address: user.email,
            verified: user.emailVerified,
            hasPassword: !!user.passwordHash,
          }
        : null,
      canUnlink: user
        ? unlinkable(user)
        : { email: false, telegram: false, max: false },
    };
  }

  public async setNotifyChannels(
    userId: number,
    channels: BotChannelKey[],
  ): Promise<void> {
    await this.prisma.sportProfile.update({
      where: { userId },
      data: { notifyChannels: channels },
    });
    this.logger.log(
      `Куда писать: userId=${userId}, ${channels.join('+') || 'по умолчанию'}`,
    );
  }

  /** Отвязать мессенджер: данные остаются у аккаунта, в отвязанном чате бот начнёт с нуля. */
  public async unlink(userId: number, channel: BotChannelKey): Promise<void> {
    const run = this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        omit: { passwordHash: false },
      });
      if (!user?.[COLUMNS[channel].id])
        throw new BadRequestException(
          `${BOT_CHANNEL_TITLE[channel]} не привязан.`,
        );
      if (!unlinkable(user)[channel === 'TELEGRAM' ? 'telegram' : 'max'])
        throw new BadRequestException(
          'Это единственный способ входа. Сначала привяжи почту или другой мессенджер.',
        );
      const identity: Prisma.UserUncheckedUpdateInput =
        channel === 'TELEGRAM'
          ? { telegramId: null, telegramData: Prisma.DbNull }
          : { maxId: null, maxData: Prisma.DbNull };
      // Условие повторено в where: параллельная отвязка почты не должна оставить аккаунт без входа
      const rest = otherBotChannel(channel);
      await tx.user.update({
        where: {
          id: userId,
          OR: [
            { [COLUMNS[rest].id]: { not: null } },
            { vkId: { not: null } },
            {
              AND: [
                { email: { not: null } },
                { emailVerified: true },
                { passwordHash: { not: null } },
              ],
            },
          ],
        },
        data: {
          ...identity,
          data: pickData(user.data, channel, false) as Prisma.InputJsonValue,
        },
      });
      await tx.botSession.deleteMany({ where: { userId, channel } });
      await tx.botGroupMember.deleteMany({
        where: { userId, group: { channel } },
      });
      await tx.sportProfile.updateMany({
        where: { userId },
        data: { notifyChannels: [] },
      });
    });
    await run.catch((error: unknown) => {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        this.logger.warn(`Параллельная отвязка: userId=${userId}, ${channel}`);
        throw new BadRequestException(
          'Способы входа только что изменились — обнови экран и проверь.',
        );
      }
      throw error;
    });
    this.logger.log(`Мессенджер отвязан: userId=${userId}, ${channel}`);
  }
}
