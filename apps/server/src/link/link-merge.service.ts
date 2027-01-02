import { Injectable, Logger } from '@nestjs/common';

import { Prisma } from '@/generated/prisma/client';
import { PlanDayService } from '@/plan/plan-day.service';
import { stampFields } from '@/sync/field-stamps';

type Tx = Prisma.TransactionClient;

/** Начало вчерашних суток: сроки пауз и ограничений — даты, запас нужен на пояс пользователя */
const yesterday = () =>
  new Date(
    `${new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}T00:00:00.000Z`,
  );

/**
 * Слияние двух аккаунтов при привязке мессенджера: записи второго переезжают к выжившему.
 * Строки не копируются, а меняют владельца: их clientId сохраняются, и офлайн-копия на телефоне
 * не плодит дублей. Где место занято (вес и день плана за дату, действующая пауза), остаётся
 * запись выжившего. Настройки профиля всегда его.
 */
@Injectable()
export class LinkMergeService {
  private readonly logger = new Logger(`🔗 ${LinkMergeService.name}`);

  constructor(private readonly planDays: PlanDayService) {}

  /** Внутри чужой транзакции и до удаления второго аккаунта: каскад унёс бы всё, что не переехало. */
  public async absorb(tx: Tx, keeperId: number, loserId: number): Promise<void> {
    const programs = await this.movePrograms(tx, keeperId, loserId);
    const workouts = await this.moveWorkouts(tx, keeperId, loserId);
    await this.movePlanDays(tx, keeperId, loserId);
    await this.moveBodyWeights(tx, keeperId, loserId);
    // Голодания — история: переезжают все. Настройки остаются от основного аккаунта
    await tx.fast.updateMany({
      where: { userId: loserId },
      data: { userId: keeperId },
    });
    await tx.vacuumSession.updateMany({
      where: { userId: loserId },
      data: { userId: keeperId },
    });
    await this.moveRegime(tx, keeperId, loserId);
    await this.moveStretching(tx, keeperId, loserId);
    await this.moveSocial(tx, keeperId, loserId);
    await this.moveRest(tx, keeperId, loserId);
    if (workouts) await this.planDays.recalcStreak(keeperId, tx);
    this.logger.log(
      `Записи перенесены: userId=${loserId} → userId=${keeperId}, программ=${programs}, тренировок=${workouts}`,
    );
  }

  // ── Тренировочные данные ────────────────────────────────────────────────

  private async movePrograms(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<number> {
    // Черновики — вместе с программами: они на них ссылаются
    await tx.exercise.updateMany({
      where: { authorId: loserId },
      data: { authorId: keeperId },
    });
    await tx.stretch.updateMany({
      where: { authorId: loserId },
      data: { authorId: keeperId },
    });
    const program = { ownerId: loserId };
    // Синк отдаёт дочерние строки по их собственному updatedAt — без отметки телефон их не увидит
    const touched = { updatedAt: new Date() };
    await tx.complexExercise.updateMany({
      where: { complex: { program } },
      data: touched,
    });
    await tx.complex.updateMany({ where: { program }, data: touched });
    const { count } = await tx.program.updateMany({
      where: program,
      data: { ownerId: keeperId },
    });

    const second = await tx.sportProfile.findUnique({
      where: { userId: loserId },
      select: {
        activeProgramId: true,
        nextComplexId: true,
        newsEnabled: true,
      },
    });
    // Отписка от новостей сильнее: в любом из аккаунтов — выключены и в объединённом
    if (second && !second.newsEnabled) {
      await tx.sportProfile.updateMany({
        where: { userId: keeperId },
        data: { newsEnabled: false },
      });
      await stampFields(tx, 'profile', keeperId, ['newsEnabled']);
    }
    if (second?.activeProgramId)
      await tx.sportProfile.updateMany({
        where: { userId: keeperId, activeProgramId: null },
        data: {
          activeProgramId: second.activeProgramId,
          nextComplexId: second.nextComplexId,
        },
      });
    return count;
  }

  private async moveWorkouts(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<number> {
    // Идущая тренировка у аккаунта одна: вторую закрываем временем последнего подхода
    if (
      await tx.workout.count({
        where: { userId: keeperId, status: 'IN_PROGRESS' },
      })
    ) {
      const running = await tx.workout.findMany({
        where: { userId: loserId, status: 'IN_PROGRESS' },
        select: {
          id: true,
          startedAt: true,
          exercises: { select: { sets: { select: { doneAt: true } } } },
        },
      });
      for (const { id, startedAt, exercises } of running) {
        const last = Math.max(
          +startedAt,
          ...exercises.flatMap((e) => e.sets.map((s) => +(s.doneAt ?? 0))),
        );
        await tx.workout.update({
          where: { id },
          data: { status: 'AUTO_CLOSED', finishedAt: new Date(last) },
        });
      }
    }
    const workout = { userId: loserId };
    const touched = { updatedAt: new Date() };
    await tx.workoutSet.updateMany({
      where: { workoutExercise: { workout } },
      data: touched,
    });
    await tx.workoutExercise.updateMany({ where: { workout }, data: touched });
    await tx.workoutStretch.updateMany({ where: { workout }, data: touched });
    const { count } = await tx.workout.updateMany({
      where: workout,
      data: { userId: keeperId },
    });
    return count;
  }

  /**
   * Сделанные дни переезжают все. Пропуски и паузы — только из времени до первого дня выжившего:
   * позже человек занимался в нём, и пропуски заброшенного аккаунта сломали бы серию.
   */
  private async movePlanDays(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const own = await tx.planDay.findMany({
      where: { userId: keeperId },
      orderBy: { date: 'asc' },
      select: { id: true, date: true, status: true, workoutId: true },
    });
    const first = own[0]?.date;
    const done = await tx.planDay.findMany({
      where: { userId: loserId, status: 'DONE' },
      select: { date: true },
    });
    const doneDates = new Set(done.map((d) => +d.date));
    const replaced = own.filter(
      (d) =>
        d.status !== 'DONE' && d.workoutId === null && doneDates.has(+d.date),
    );
    await tx.planDay.deleteMany({
      where: { id: { in: replaced.map((d) => d.id) } },
    });
    const gone = new Set(replaced.map((d) => d.id));
    await tx.planDay.updateMany({
      where: {
        userId: loserId,
        date: { notIn: own.filter((d) => !gone.has(d.id)).map((d) => d.date) },
        OR: [
          { status: 'DONE' },
          {
            status: { in: ['MISSED', 'PAUSED'] },
            ...(first && { date: { lt: first } }),
          },
        ],
      },
      data: { userId: keeperId },
    });
  }

  private async moveBodyWeights(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const taken = await tx.bodyWeight.findMany({
      where: { userId: keeperId },
      select: { date: true },
    });
    await tx.bodyWeight.updateMany({
      where: { userId: loserId, date: { notIn: taken.map((w) => w.date) } },
      data: { userId: keeperId },
    });
  }

  /** Паузы и ограничения: прошедшие — история, действующая поверх действующей не ставится. */
  private async moveRegime(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const since = yesterday();
    const current = { OR: [{ endDate: null }, { endDate: { gte: since } }] };

    const paused = await tx.pause.count({
      where: { userId: keeperId, endedAt: null, ...current },
    });
    await tx.pause.updateMany({
      where: {
        userId: loserId,
        ...(paused && {
          OR: [{ endedAt: { not: null } }, { endDate: { lt: since } }],
        }),
      },
      data: { userId: keeperId },
    });

    const limited = await tx.limitation.findMany({
      where: { userId: keeperId, cancelledAt: null, ...current },
      select: { jointId: true },
    });
    await tx.limitation.updateMany({
      where: {
        userId: loserId,
        OR: [
          { jointId: { notIn: limited.map((l) => l.jointId) } },
          { cancelledAt: { not: null } },
          { endDate: { lt: since } },
        ],
      },
      data: { userId: keeperId },
    });
  }

  private async moveStretching(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const excluded = await tx.stretchExclusion.findMany({
      where: { userId: keeperId },
      select: { stretchId: true },
    });
    await tx.stretchExclusion.updateMany({
      where: {
        userId: loserId,
        stretchId: { notIn: excluded.map((e) => e.stretchId) },
      },
      data: { userId: keeperId },
    });
    await tx.stretchSession.updateMany({
      where: { userId: loserId },
      data: { userId: keeperId },
    });
  }

  // ── Друзья и прочее ─────────────────────────────────────────────────────

  private async moveSocial(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const pair = [keeperId, loserId];
    // Блокировки первыми: дружба с заблокированным не должна вернуться
    const blocks = await tx.userBlock.findMany({
      where: { OR: [{ blockerId: loserId }, { blockedId: loserId }] },
    });
    await tx.userBlock.createMany({
      data: blocks
        .filter(
          (b) => !(pair.includes(b.blockerId) && pair.includes(b.blockedId)),
        )
        .map((b) => ({
          blockerId: b.blockerId === loserId ? keeperId : b.blockerId,
          blockedId: b.blockedId === loserId ? keeperId : b.blockedId,
          createdAt: b.createdAt,
        })),
      skipDuplicates: true,
    });
    const barred = await tx.userBlock.findMany({
      where: { OR: [{ blockerId: keeperId }, { blockedId: keeperId }] },
      select: { blockerId: true, blockedId: true },
    });
    const strangers = new Set([
      ...pair,
      ...barred.flatMap((b) => [b.blockerId, b.blockedId]),
    ]);
    await tx.friendship.deleteMany({
      where: {
        OR: [
          { userAId: keeperId, userBId: { in: [...strangers] } },
          { userBId: keeperId, userAId: { in: [...strangers] } },
        ],
      },
    });

    const friendships = await tx.friendship.findMany({
      where: { OR: [{ userAId: loserId }, { userBId: loserId }] },
    });
    await tx.friendship.createMany({
      data: friendships
        .map((f) => ({
          friendId: f.userAId === loserId ? f.userBId : f.userAId,
          createdAt: f.createdAt,
        }))
        .filter((f) => !strangers.has(f.friendId))
        // Пара хранится один раз: userAId < userBId
        .map((f) => ({
          userAId: Math.min(keeperId, f.friendId),
          userBId: Math.max(keeperId, f.friendId),
          createdAt: f.createdAt,
        })),
      skipDuplicates: true,
    });
    await tx.friendInvite.updateMany({
      where: { senderId: loserId },
      data: { senderId: keeperId },
    });

    const groups = await tx.botGroupMember.findMany({
      where: { userId: loserId },
      select: { groupId: true, createdAt: true },
    });
    await tx.botGroupMember.createMany({
      data: groups.map((g) => ({ ...g, userId: keeperId })),
      skipDuplicates: true,
    });
  }

  private async moveRest(
    tx: Tx,
    keeperId: number,
    loserId: number,
  ): Promise<void> {
    const byUser = { where: { userId: loserId }, data: { userId: keeperId } };
    const byAuthor = {
      where: { authorId: loserId },
      data: { authorId: keeperId },
    };
    await tx.feedback.updateMany(byUser);
    await tx.complaint.updateMany(byUser);
    await tx.starPayment.updateMany(byUser);
    await tx.renderJob.updateMany(byUser);
    // Журнал операций: повтор уже применённой пачки со второго устройства не должен пройти заново
    await tx.syncOp.updateMany(byUser);
    await tx.moderationRequest.updateMany(byAuthor);
    await tx.programTag.updateMany(byAuthor);
  }
}
