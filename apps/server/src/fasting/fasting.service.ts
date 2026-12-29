import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { hhmmToMinutes, localMinutes, msg } from '@/bot';
import { paginatePrisma } from '@/common/prisma';
import { Fast, Prisma, SportProfile } from '@/generated/prisma/client';
import { MessengerMessage } from '@/messengers';
import { ProfileService } from '@/profile/profile.service';

import { CreateFastDto } from './dto/create-fast.dto';
import { FastListQueryDto } from './dto/fast-list-query.dto';
import { FastResponseDto } from './dto/fast.response.dto';
import { FastingSettingsResponseDto } from './dto/fasting-settings.response.dto';
import { UpdateFastDto } from './dto/update-fast.dto';
import { UpdateFastingSettingsDto } from './dto/update-fasting-settings.dto';
import {
  FAST_CLOCK_SKEW_MS,
  FAST_MAX_DURATION_MS,
  FAST_REMIND_LATE_MINUTES,
} from './fasting.constants';

const MINUTES_IN_DAY = 24 * 60;
const MINUTE_MS = 60_000;

const isPrismaCode = (error: unknown, code: string): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

const hoursLabel = (minutes: number): string =>
  minutes % 60
    ? `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`
    : `${minutes / 60} ч`;

const clockLabel = (dayMinutes: number): string =>
  [Math.floor(dayMinutes / 60), dayMinutes % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');

/** Поля настройки в API → колонки профиля. */
export const SETTINGS_COLUMNS = {
  enabled: 'fastingEnabled',
  fastStart: 'fastStart',
  fastMinutes: 'fastMinutes',
  remindBefore: 'fastRemindBefore',
  remindStart: 'fastRemindStart',
  remindGoal: 'fastRemindGoal',
  streakMode: 'fastStreakMode',
  weeklyGoal: 'fastWeeklyGoal',
  disclaimerAcceptedAt: 'fastDisclaimerAcceptedAt',
} as const satisfies Record<keyof UpdateFastingSettingsDto, keyof SportProfile>;

@Injectable()
export class FastingService {
  private readonly logger = new Logger(`🍽 ${FastingService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly profiles: ProfileService,
  ) {}

  // ── Настройки ───────────────────────────────────────────────────────────

  public async settings(userId: number): Promise<FastingSettingsResponseDto> {
    const profile = await this.prisma.sportProfile.findUniqueOrThrow({
      where: { userId },
    });
    return this.toSettings(profile);
  }

  /** @param at время правки на телефоне: офлайн-правка отмечает поля им, а не временем сервера */
  public async updateSettings(
    userId: number,
    dto: UpdateFastingSettingsDto,
    at?: Date,
  ): Promise<FastingSettingsResponseDto> {
    const profile = await this.profiles.update(
      userId,
      {
        ...this.toColumns(dto),
        // Отрезок начался или закончился до включения или смены расписания — писать о нём не о чем
        ...(dto.enabled ||
        dto.fastStart !== undefined ||
        dto.fastMinutes !== undefined
          ? { fastGoalRemindedAt: new Date(), fastStartRemindedAt: new Date() }
          : {}),
        // Включили после времени старта — сегодняшний цикл задним числом не начинаем:
        // экран сам предложит «Начать сейчас» или «с 20:00»
        ...(dto.enabled
          ? { fastAutoStartedAt: await this.cycleStartOf(userId, dto) }
          : {}),
      },
      at,
    );
    if (dto.enabled !== undefined)
      this.logger.log(
        `Голодание ${dto.enabled ? 'включено' : 'выключено'}: userId=${userId}`,
      );
    return this.toSettings(profile);
  }

  /** Колонки профиля для полей настройки — синк сверяет по ним свежесть правки. */
  public toColumns(
    dto: UpdateFastingSettingsDto,
  ): Prisma.SportProfileUncheckedUpdateInput {
    return Object.fromEntries(
      Object.entries(dto)
        .filter(([, value]) => value !== undefined)
        .map(([field, value]) => [
          SETTINGS_COLUMNS[field as keyof UpdateFastingSettingsDto],
          field === 'disclaimerAcceptedAt' ? new Date(value as string) : value,
        ]),
    );
  }

  // ── Записи: чтение ──────────────────────────────────────────────────────

  public async list(userId: number, query: FastListQueryDto) {
    const { items, meta } = await paginatePrisma(this.prisma.fast, {
      page: query.page,
      limit: query.limit,
      where: { userId },
      orderBy: { startedAt: 'desc' },
    });
    this.logger.debug(
      `Список голоданий: userId=${userId}, страница=${meta.page}, всего=${meta.total}`,
    );
    return { items: items.map((fast) => this.toFast(fast)), meta };
  }

  public async one(userId: number, clientId: string): Promise<FastResponseDto> {
    const fast = await this.prisma.fast.findFirst({
      where: { clientId, userId },
    });
    if (!fast) throw new NotFoundException('Запись о голодании не найдена.');
    return this.toFast(fast);
  }

  // ── Записи: правка ──────────────────────────────────────────────────────

  /** Начать голодание или записать прошедшее. Цель берётся из настроек и дальше не меняется. */
  public async create(
    userId: number,
    dto: CreateFastDto,
  ): Promise<FastResponseDto> {
    const startedAt = dto.startedAt ? new Date(dto.startedAt) : new Date();
    const endedAt = dto.endedAt ? new Date(dto.endedAt) : null;
    this.checkRange(startedAt, endedAt);
    // Уникальности «одно идущее» в базе нет: частичный индекс Prisma не описывает, а синк
    // с двух телефонов может честно привезти два старта. Поэтому — проверка запросом
    if (!endedAt) {
      const running = await this.prisma.fast.findFirst({
        where: { userId, endedAt: null },
        select: { id: true },
      });
      if (running) throw new ConflictException('Голодание уже идёт.');
    }
    await this.checkOverlap(userId, startedAt, endedAt);
    const targetMinutes =
      dto.targetMinutes ??
      (
        await this.prisma.sportProfile.findUniqueOrThrow({
          where: { userId },
          select: { fastMinutes: true },
        })
      ).fastMinutes;
    try {
      const fast = await this.prisma.fast.create({
        data: {
          userId,
          startedAt,
          endedAt,
          targetMinutes,
          ...(dto.clientId ? { clientId: dto.clientId } : {}),
        },
      });
      this.logger.log(
        `Голодание ${endedAt ? 'записано' : 'начато'}: fastId=${fast.id}, userId=${userId}, цель=${targetMinutes} мин`,
      );
      return this.toFast(fast);
    } catch (error) {
      if (isPrismaCode(error, 'P2002'))
        throw new ConflictException('Такая запись о голодании уже есть.');
      throw error;
    }
  }

  /**
   * Голодание с телефона: правило «одно идущее» не проверяем — старт уже случился офлайн,
   * отказ потерял бы запись. Повтор операции возвращает уже созданную строку.
   */
  public async createFromClient(
    userId: number,
    clientId: string,
    dto: CreateFastDto,
  ): Promise<{ id: number } | null> {
    const startedAt = new Date(dto.startedAt ?? Date.now());
    const endedAt = dto.endedAt ? new Date(dto.endedAt) : null;
    this.checkRange(startedAt, endedAt);
    const targetMinutes =
      dto.targetMinutes ??
      (
        await this.prisma.sportProfile.findUniqueOrThrow({
          where: { userId },
          select: { fastMinutes: true },
        })
      ).fastMinutes;
    // Тот же цикл уже завёл автостарт сервера (телефон был без сети и завёл свой) — остаётся запись
    // телефона: на неё ссылаются его следующие операции. Конец и «не считать» из веба переносим
    const twin = await this.prisma.fast.findFirst({
      where: { userId, startedAt, clientId: { not: clientId } },
    });
    if (twin) await this.prisma.fast.delete({ where: { id: twin.id } });
    await this.prisma.fast.createMany({
      data: [
        {
          userId,
          clientId,
          startedAt,
          endedAt: endedAt ?? twin?.endedAt ?? null,
          skipped: twin?.skipped ?? false,
          targetMinutes,
        },
      ],
      skipDuplicates: true,
    });
    const row = await this.prisma.fast.findFirst({
      where: { clientId, userId },
      select: { id: true },
    });
    this.logger.log(
      `Голодание с телефона: fastId=${row?.id ?? '—'}, userId=${userId}`,
    );
    return row;
  }

  /** @param fromClient правка с телефона: пересечения не проверяем, как и в createFromClient */
  public async update(
    userId: number,
    clientId: string,
    dto: UpdateFastDto,
    fromClient = false,
  ): Promise<FastResponseDto> {
    const current = await this.one(userId, clientId);
    const startedAt = new Date(dto.startedAt ?? current.startedAt);
    const endedAt =
      dto.endedAt === undefined
        ? current.endedAt && new Date(current.endedAt)
        : dto.endedAt && new Date(dto.endedAt);
    this.checkRange(startedAt, endedAt || null);
    // «Поел» (конец у идущего) не проверяем: старое пересечение не должно мешать закрыть запись
    const moved =
      +startedAt !== Date.parse(current.startedAt) ||
      (current.endedAt !== null &&
        (endedAt ? +endedAt : null) !== Date.parse(current.endedAt));
    if (moved && !fromClient)
      await this.checkOverlap(userId, startedAt, endedAt || null, current.id);
    const fast = await this.prisma.fast.update({
      where: { id: current.id },
      data: {
        startedAt,
        endedAt: endedAt || null,
        ...(dto.skipped === undefined ? {} : { skipped: dto.skipped }),
      },
    });
    this.logger.log(
      `Голодание изменено: fastId=${fast.id}, userId=${userId}, ${fast.skipped ? 'не считается' : 'считается'}`,
    );
    return this.toFast(fast);
  }

  /** «Поел»: закрыть идущее голодание. Уже закрытое не трогаем. */
  public async finish(
    userId: number,
    clientId: string,
    endedAt?: string,
  ): Promise<FastResponseDto> {
    const current = await this.one(userId, clientId);
    if (current.endedAt)
      throw new ConflictException('Это голодание уже закончено.');
    const end = endedAt ? new Date(endedAt) : new Date();
    this.checkRange(new Date(current.startedAt), end);
    const fast = await this.prisma.fast.update({
      where: { id: current.id },
      data: { endedAt: end },
    });
    const minutes = Math.round((+end - +fast.startedAt) / MINUTE_MS);
    this.logger.log(
      `Голодание закончено: fastId=${fast.id}, userId=${userId}, ${minutes} из ${fast.targetMinutes} мин`,
    );
    return this.toFast(fast);
  }

  /** @returns false — записи уже нет */
  public async remove(userId: number, clientId: string): Promise<boolean> {
    const { count } = await this.prisma.fast.deleteMany({
      where: { clientId, userId },
    });
    if (count)
      this.logger.log(
        `Голодание удалено: clientId=${clientId}, userId=${userId}`,
      );
    return count > 0;
  }

  // ── Расписание ──────────────────────────────────────────────────────────

  /**
   * Отрезок заканчивается сам в момент цели и идёт в зачёт без нажатий: кнопок старта и конца в приложении
   * нет. Конец — ровно время цели, а не время тика: телефон офлайн ставит то же значение.
   * @returns закрыт ли отрезок
   */
  public async autoFinish(profile: SportProfile, now: Date): Promise<boolean> {
    if (!profile.fastingEnabled) return false;
    const { userId } = profile;
    const running = await this.prisma.fast.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: 'desc' },
    });
    if (!running) return false;
    const goalAt = new Date(
      +running.startedAt + running.targetMinutes * MINUTE_MS,
    );
    if (+goalAt > +now) return false;
    const { count } = await this.prisma.fast.updateMany({
      where: { id: running.id, endedAt: null },
      data: { endedAt: goalAt },
    });
    if (count)
      this.logger.log(
        `Голодание закончилось по расписанию: fastId=${running.id}, userId=${userId}, ${running.skipped ? 'не считается' : 'засчитано'}`,
      );
    return count > 0;
  }

  /**
   * Голодание начинается само в fastStart. Решение за цикл принимается один раз (fastAutoStartedAt):
   * удалённую запись крон не возвращает. Те же правила — на телефоне
   * (packages/api, entities/fasting/model/auto.ts), иначе офлайн-запись разойдётся с серверной.
   * @returns началось ли новое голодание
   */
  public async autoStart(profile: SportProfile, now: Date): Promise<boolean> {
    if (!profile.fastingEnabled) return false;
    const { userId } = profile;
    const cycleStart = this.cycleStart(
      profile.fastStart,
      profile.timeZone,
      now,
    );
    if (profile.fastAutoStartedAt && +profile.fastAutoStartedAt >= +cycleStart)
      return false;
    const { count } = await this.prisma.sportProfile.updateMany({
      where: {
        userId,
        OR: [
          { fastAutoStartedAt: null },
          { fastAutoStartedAt: { lt: cycleStart } },
        ],
      },
      data: { fastAutoStartedAt: cycleStart },
    });
    if (!count) return false;

    const running = await this.prisma.fast.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: 'desc' },
    });
    if (running) {
      const goalAt = new Date(
        +running.startedAt + running.targetMinutes * MINUTE_MS,
      );
      // Прошлое голодание не закрыли кнопкой: цель взята до нового старта — считаем, что поел по плану.
      // Цель не взята (начал поздно) — не трогаем и новое не начинаем
      if (+running.startedAt >= +cycleStart || +goalAt > +cycleStart)
        return false;
      await this.prisma.fast.update({
        where: { id: running.id },
        data: { endedAt: goalAt },
      });
      this.logger.log(
        `Голодание закрыто по цели перед новым циклом: fastId=${running.id}, userId=${userId}`,
      );
    } else {
      // В этом цикле уже что-то было: начал сам или закончил после времени старта
      const touched = await this.prisma.fast.findFirst({
        where: {
          userId,
          OR: [
            { startedAt: { gte: cycleStart } },
            { endedAt: { gt: cycleStart } },
          ],
        },
        select: { id: true },
      });
      if (touched) return false;
    }
    const fast = await this.prisma.fast.create({
      data: {
        userId,
        startedAt: cycleStart,
        targetMinutes: profile.fastMinutes,
      },
    });
    this.logger.log(
      `Голодание началось по расписанию: fastId=${fast.id}, userId=${userId}, с ${cycleStart.toISOString()}`,
    );
    return true;
  }

  /** Последний наступивший момент fastStart в поясе пользователя, ровно по минуте. */
  private cycleStart(fastStart: string, timeZone: string, now: Date): Date {
    return this.lastMoment(hhmmToMinutes(fastStart), timeZone, now);
  }

  private lastMoment(dayMinutes: number, timeZone: string, now: Date): Date {
    const passed =
      (localMinutes(timeZone, now) - dayMinutes + MINUTES_IN_DAY) %
      MINUTES_IN_DAY;
    return new Date(
      Math.floor(+now / MINUTE_MS) * MINUTE_MS - passed * MINUTE_MS,
    );
  }

  private async cycleStartOf(
    userId: number,
    dto: UpdateFastingSettingsDto,
  ): Promise<Date> {
    const profile = await this.prisma.sportProfile.findUniqueOrThrow({
      where: { userId },
      select: { fastStart: true, timeZone: true },
    });
    return this.cycleStart(
      dto.fastStart ?? profile.fastStart,
      profile.timeZone,
      new Date(),
    );
  }

  // ── Напоминания ─────────────────────────────────────────────────────────

  /**
   * Что пора написать пользователю. Вызывает крон раз в минуту; отметки ставятся здесь же,
   * условием в where — два тика одно напоминание не пошлют.
   * @param today сегодняшний день в поясе пользователя
   * @param minutes минуты суток в поясе пользователя
   */
  public async dueReminders(
    profile: SportProfile,
    today: Date,
    minutes: number,
    now: Date,
  ): Promise<MessengerMessage[]> {
    if (!profile.fastingEnabled) return [];
    const { userId } = profile;
    const messages: MessengerMessage[] = [];
    const last = await this.prisma.fast.findFirst({
      where: { userId },
      orderBy: { startedAt: 'desc' },
    });

    const start = await this.startReminder(profile, now);
    if (start) messages.push(start);

    const goal = await this.goalReminder(profile, now);
    if (goal) messages.push(goal);

    // Пока голодание идёт, окно еды закрыто — напоминать о его конце незачем
    if (!(last && !last.endedAt) && profile.fastRemindBefore > 0) {
      const at =
        (hhmmToMinutes(profile.fastStart) -
          profile.fastRemindBefore +
          MINUTES_IN_DAY) %
        MINUTES_IN_DAY;
      const late = minutes - at;
      if (late >= 0 && late < FAST_REMIND_LATE_MINUTES) {
        const { count } = await this.prisma.sportProfile.updateMany({
          where: {
            userId,
            OR: [{ fastRemindedOn: null }, { fastRemindedOn: { lt: today } }],
          },
          data: { fastRemindedOn: today },
        });
        if (count) {
          messages.push(this.windowMessage(profile));
          this.logger.log(`Напоминание о конце окна еды: userId=${userId}`);
        }
      }
    }
    return messages;
  }

  /** «Период без еды начался» — по расписанию, как и «можно есть» */
  private async startReminder(
    profile: SportProfile,
    now: Date,
  ): Promise<MessengerMessage | null> {
    if (!profile.fastRemindStart) return null;
    const { userId, fastStart, fastMinutes, timeZone } = profile;
    const startAt = this.cycleStart(fastStart, timeZone, now);
    // Сервер простаивал — писать поздно
    if (+now - +startAt >= FAST_REMIND_LATE_MINUTES * MINUTE_MS) return null;

    const fast = await this.fastStartedAt(userId, +startAt);
    // Отрезок попросили не считать
    if (fast?.skipped) return null;

    const { count } = await this.prisma.sportProfile.updateMany({
      where: {
        userId,
        OR: [
          { fastStartRemindedAt: null },
          { fastStartRemindedAt: { lt: startAt } },
        ],
      },
      data: { fastStartRemindedAt: now },
    });
    if (!count) return null;
    this.logger.log(`Напоминание «период без еды начался»: userId=${userId}`);
    const eatAt =
      (hhmmToMinutes(fastStart) + fastMinutes) % MINUTES_IN_DAY;
    return msg(
      `🌙 Период без еды начался: ${hoursLabel(fastMinutes)}.\n\n🍽 Есть снова можно с ${clockLabel(eatAt)}.`,
    );
  }

  /**
   * «Можно есть» — по расписанию, а не по записи отрезка: экран и телефон считают так же, а записи нет,
   * если режим включили посреди голода
   */
  private async goalReminder(
    profile: SportProfile,
    now: Date,
  ): Promise<MessengerMessage | null> {
    if (!profile.fastRemindGoal) return null;
    const { userId, fastStart, fastMinutes, timeZone } = profile;
    const eatingStart =
      (hhmmToMinutes(fastStart) + fastMinutes) % MINUTES_IN_DAY;
    const goalAt = this.lastMoment(eatingStart, timeZone, now);
    // Сервер простаивал — писать поздно
    if (+now - +goalAt >= FAST_REMIND_LATE_MINUTES * MINUTE_MS) return null;

    const startedAt = +goalAt - fastMinutes * MINUTE_MS;
    const fast = await this.fastStartedAt(userId, startedAt);
    // Отрезок попросили не считать или прежняя версия закрыла его кнопкой раньше цели
    if (fast?.skipped || (fast?.endedAt && +fast.endedAt < +goalAt))
      return null;

    const { count } = await this.prisma.sportProfile.updateMany({
      where: {
        userId,
        OR: [
          { fastGoalRemindedAt: null },
          { fastGoalRemindedAt: { lt: goalAt } },
        ],
      },
      data: { fastGoalRemindedAt: now },
    });
    if (!count) return null;
    this.logger.log(`Напоминание «можно есть»: userId=${userId}`);
    return msg(
      `🎉 ${hoursLabel(fastMinutes)} без еды позади!\n\n🍽 Можно есть до ${fastStart}.`,
    );
  }

  /** Запись отрезка с этим началом по расписанию: минута допуска на округление телефона */
  private fastStartedAt(userId: number, startedAt: number) {
    return this.prisma.fast.findFirst({
      where: {
        userId,
        startedAt: {
          gt: new Date(startedAt - MINUTE_MS),
          lt: new Date(startedAt + MINUTE_MS),
        },
      },
    });
  }

  private windowMessage(profile: SportProfile): MessengerMessage {
    return msg(
      `⏳ Окно еды закрывается в ${profile.fastStart}.\n\n🌙 Дальше ${hoursLabel(profile.fastMinutes)} без еды.`,
    );
  }

  // ── Проверки и формат ───────────────────────────────────────────────────

  private checkRange(startedAt: Date, endedAt: Date | null): void {
    const now = Date.now();
    if (+startedAt > now + FAST_CLOCK_SKEW_MS)
      throw new BadRequestException('Начало голодания ещё не наступило.');
    if (!endedAt) return;
    if (+endedAt <= +startedAt)
      throw new BadRequestException('Конец должен быть позже начала.');
    if (+endedAt > now + FAST_CLOCK_SKEW_MS)
      throw new BadRequestException('Конец голодания ещё не наступил.');
    if (+endedAt - +startedAt > FAST_MAX_DURATION_MS)
      throw new BadRequestException('Голодание не может быть дольше 72 часов.');
  }

  /** Время без еды не накладывается на другие законченные записи; встык — можно */
  private async checkOverlap(
    userId: number,
    startedAt: Date,
    endedAt: Date | null,
    exceptId?: number,
  ): Promise<void> {
    // Время в форме вводят с точностью до минуты: «поел в 10:00:35, начал в 10:00» — не пересечение
    const other = await this.prisma.fast.findFirst({
      where: {
        userId,
        id: exceptId ? { not: exceptId } : undefined,
        endedAt: { gte: new Date(+startedAt + MINUTE_MS) },
        ...(endedAt
          ? { startedAt: { lte: new Date(+endedAt - MINUTE_MS) } }
          : {}),
      },
      select: { id: true },
    });
    if (other)
      throw new ConflictException(
        'Это время пересекается с другой записью о голодании.',
      );
  }

  private toSettings(profile: SportProfile): FastingSettingsResponseDto {
    return {
      enabled: profile.fastingEnabled,
      fastStart: profile.fastStart,
      fastMinutes: profile.fastMinutes,
      remindBefore: profile.fastRemindBefore,
      remindStart: profile.fastRemindStart,
      remindGoal: profile.fastRemindGoal,
      streakMode: profile.fastStreakMode,
      weeklyGoal: profile.fastWeeklyGoal,
      disclaimerAcceptedAt:
        profile.fastDisclaimerAcceptedAt?.toISOString() ?? null,
    };
  }

  private toFast(fast: Fast): FastResponseDto {
    return {
      id: fast.id,
      clientId: fast.clientId,
      startedAt: fast.startedAt.toISOString(),
      endedAt: fast.endedAt?.toISOString() ?? null,
      targetMinutes: fast.targetMinutes,
      skipped: fast.skipped,
    };
  }
}
