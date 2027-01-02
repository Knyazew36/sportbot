import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { localToday, parseUserTime, weekdayOf } from '@/bot';
import { Prisma, SportProfile } from '@/generated/prisma/client';
import { definedFields, stampFields } from '@/sync/field-stamps';
import { UploadService } from '@/upload/upload.service';

export const CITY_ZONES: { title: string; zone: string }[] = [
  { title: 'Калининград', zone: 'Europe/Kaliningrad' },
  { title: 'Москва', zone: 'Europe/Moscow' },
  { title: 'Самара', zone: 'Europe/Samara' },
  { title: 'Екатеринбург', zone: 'Asia/Yekaterinburg' },
  { title: 'Омск', zone: 'Asia/Omsk' },
  { title: 'Новосибирск', zone: 'Asia/Novosibirsk' },
  { title: 'Красноярск', zone: 'Asia/Krasnoyarsk' },
  { title: 'Иркутск', zone: 'Asia/Irkutsk' },
  { title: 'Якутск', zone: 'Asia/Yakutsk' },
  { title: 'Владивосток', zone: 'Asia/Vladivostok' },
  { title: 'Магадан', zone: 'Asia/Magadan' },
  { title: 'Камчатка', zone: 'Asia/Kamchatka' },
];

/** Название пояса для людей: город из списка или «UTC+5». */
export const zoneTitle = (zone: string): string =>
  CITY_ZONES.find((city) => city.zone === zone)?.title ??
  // Etc/GMT-5 — это UTC+5: знак у Etc обратный
  zone.replace(/^Etc\/GMT([+-]?)(\d*)$/, (_m, sign: string, hours: string) =>
    hours ? `UTC${sign === '-' ? '+' : '−'}${hours}` : 'UTC',
  );

/** Шаги первого запуска: дни, время вопросов, программа. Часовой пояс — Москва по умолчанию, меняется в настройках. */
export const ONBOARDING_STEPS = 3;

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(`👤 ${ProfileService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadService,
  ) {}

  // ── Настройки ───────────────────────────────────────────────────────────

  /** at — время правки для отметок полей: у офлайн-правки с телефона это время действия */
  public async update(
    userId: number,
    data: Prisma.SportProfileUncheckedUpdateInput,
    at?: Date,
  ): Promise<SportProfile> {
    const profile = await this.prisma.sportProfile.update({
      where: { userId },
      data,
    });
    await stampFields(this.prisma, 'profile', userId, definedFields(data), at);
    this.logger.log(
      `Настройки изменены: userId=${userId}, поля: ${Object.keys(data).join(', ')}`,
    );
    if (data.trainingDays) await this.dropUnscheduledToday(profile);
    return profile;
  }

  /**
   * Сегодня убрали из расписания: заведённый утром день плана без ответа снимается,
   * иначе он ждёт тренировку на главном экране и вечерний вопрос. Перенесённый день остаётся.
   */
  private async dropUnscheduledToday(profile: SportProfile): Promise<void> {
    const today = localToday(profile.timeZone);
    if (profile.trainingDays.includes(weekdayOf(today))) return;
    const { count } = await this.prisma.planDay.deleteMany({
      where: {
        userId: profile.userId,
        date: today,
        type: 'PLANNED',
        status: 'PENDING',
      },
    });
    if (count)
      this.logger.log(
        `День плана снят с расписания: userId=${profile.userId}, ${today.toISOString().slice(0, 10)}`,
      );
  }

  /**
   * Пояс по введённому пользователем текущему времени: смещение от UTC с шагом в час,
   * фиксированный пояс Etc/GMT±N (у Etc знак обратный: UTC+5 — это Etc/GMT-5).
   */
  public zoneFromLocalTime(input: string, now = new Date()): string {
    const time = parseUserTime(input);
    if (!time)
      throw new BadRequestException(
        'Не понял время. Напиши, сколько у тебя сейчас, например «14:30».',
      );
    const [hour, minute] = time.split(':').map(Number);
    const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    let offset = Math.round((hour * 60 + minute - utcMinutes) / 60);
    if (offset > 14) offset -= 24;
    if (offset < -11) offset += 24;
    if (offset === 0) return 'Etc/GMT';
    return `Etc/GMT${offset > 0 ? '-' : '+'}${Math.abs(offset)}`;
  }

  public toggleDay(days: number[], day: number): number[] {
    return days.includes(day)
      ? days.filter((d) => d !== day)
      : [...days, day].sort((a, b) => a - b);
  }

  // ── Удаление данных ─────────────────────────────────────────────────────

  /**
   * «Удалить мои данные»: уходит строка User и всё личное каскадом. Одобренные записи справочника
   * остаются без автора, копии программ у друзей — без источника.
   */
  public async deleteAccount(userId: number): Promise<void> {
    const avatarPath = await this.prisma.$transaction((tx) =>
      this.eraseUser(tx, userId),
    );
    // Файл — только после коммита: откат транзакции не должен оставить запись без фото
    this.uploads.deleteByRelativePath(avatarPath);
    this.logger.log(`Данные пользователя удалены: userId=${userId}`);
  }

  /**
   * Стереть пользователя внутри чужой транзакции — так же уходит аккаунт, проигравший при
   * привязке второго мессенджера (LinkService).
   * @returns путь к файлу аватара: файлы вне транзакции, удаляет вызывающий после коммита.
   */
  public async eraseUser(
    tx: Prisma.TransactionClient,
    userId: number,
  ): Promise<string | null> {
    await this.eraseTraining(tx, userId);
    const { avatarPath } = await tx.user.delete({
      where: { id: userId },
      select: { avatarPath: true },
    });
    return avatarPath;
  }

  /**
   * «Оставить данные с телефона»: тренировочные данные стираются, чтобы телефон залил свои.
   * Способы входа, настройки профиля, друзья, блокировки, обращения и платежи остаются.
   * Журнал SyncOp не трогаем: по нему повтор уже применённой пачки со второго устройства не воскресит стёртое.
   */
  public async resetSportData(userId: number): Promise<void> {
    const counts = await this.prisma.$transaction(async (tx) => {
      const workouts = await tx.workout.count({ where: { userId } });
      const programs = await tx.program.count({ where: { ownerId: userId } });
      await this.eraseTraining(tx, userId);
      // Пока User жив, триггеры пишут надгробия — другие устройства уберут эти строки у себя
      await tx.planDay.deleteMany({ where: { userId } });
      await tx.pause.deleteMany({ where: { userId } });
      await tx.limitation.deleteMany({ where: { userId } });
      await tx.stretchExclusion.deleteMany({ where: { userId } });
      await tx.stretchSession.deleteMany({ where: { userId } });
      await tx.bodyWeight.deleteMany({ where: { userId } });
      await tx.fast.deleteMany({ where: { userId } });
      await tx.vacuumSession.deleteMany({ where: { userId } });
      // Незаконченный диалог бота ссылается на стёртое
      await tx.botSession.deleteMany({ where: { userId } });
      // Настройки остаются; обнуляется только то, что считалось по стёртым данным или указывало на них
      await tx.sportProfile.updateMany({
        where: { userId },
        data: {
          activeProgramId: null,
          nextComplexId: null,
          currentStreak: 0,
          bestStreak: 0,
          missedInRow: 0,
          ignoredInRow: 0,
        },
      });
      return { workouts, programs };
    });
    this.logger.warn(
      `Спортивные данные стёрты, аккаунт сохранён: userId=${userId}, тренировок=${counts.workouts}, программ=${counts.programs}`,
    );
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  /** Программы, тренировки и личные черновики справочника. */
  private async eraseTraining(
    tx: Prisma.TransactionClient,
    userId: number,
  ): Promise<void> {
    // Сначала свои программы и тренировки: они держат черновики через Restrict
    await tx.program.deleteMany({ where: { ownerId: userId } });
    await tx.workout.deleteMany({ where: { userId } });

    // Черновик, на который всё ещё кто-то ссылается, передаём этому человеку, а не удаляем
    const usedDrafts = await tx.exercise.findMany({
      where: {
        authorId: userId,
        status: 'DRAFT',
        OR: [
          { complexExercises: { some: {} } },
          { workoutExercises: { some: {} } },
        ],
      },
      select: {
        id: true,
        complexExercises: {
          take: 1,
          select: {
            complex: { select: { program: { select: { ownerId: true } } } },
          },
        },
        workoutExercises: {
          take: 1,
          select: { workout: { select: { userId: true } } },
        },
      },
    });
    for (const draft of usedDrafts) {
      const heir =
        draft.complexExercises[0]?.complex.program.ownerId ??
        draft.workoutExercises[0]?.workout.userId ??
        null;
      await tx.exercise.update({
        where: { id: draft.id },
        data: { authorId: heir },
      });
    }
    await tx.exercise.deleteMany({
      where: { authorId: userId, status: 'DRAFT' },
    });
    await tx.stretch.deleteMany({
      where: {
        authorId: userId,
        status: 'DRAFT',
        workoutStretches: { none: {} },
      },
    });
  }
}
