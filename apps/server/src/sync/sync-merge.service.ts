import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { Prisma } from '@/generated/prisma/client';
import { PlanDayService } from '@/plan/plan-day.service';
import { vacuumPoseByLevel } from '@/vacuum/vacuum.constants';

import { SyncMergeProgramDto } from './dto/merge/sync-merge-program.dto';
import { SyncMergeWorkoutDto } from './dto/merge/sync-merge-workout.dto';
import { SyncMergeDto } from './dto/merge/sync-merge.dto';

type Tx = Prisma.TransactionClient;

/** Что из названного телефоном есть в справочнике */
type Known = { exercises: Set<number>; stretches: Set<number> };

const dayOf = (value: string) => new Date(`${value}T00:00:00.000Z`);
const dayOrNull = (value?: string | null) => (value ? dayOf(value) : null);
const timeOrNull = (value?: string | null) => (value ? new Date(value) : null);

/** Начало сегодняшних суток с запасом на пояс телефона: сроки пауз и ограничений — даты */
const yesterday = () => dayOf(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10));

/**
 * Слияние записей гостя с аккаунтом. Только добавляет: ничего из аккаунта не удаляет и не переписывает.
 * Строка с тем же clientId уже есть — пропускаем, поэтому повтор после обрыва сети не плодит дублей.
 * Операции офлайн-очереди тут не годятся: они закрывают идущую тренировку, двигают очередь,
 * меняют настройки и перетирают вес за день
 */
@Injectable()
export class SyncMergeService {
  private readonly logger = new Logger(`🔄 ${SyncMergeService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly planDays: PlanDayService,
  ) {}

  // ── Слияние ─────────────────────────────────────────────────────────────

  public async merge(userId: number, dto: SyncMergeDto): Promise<number> {
    const skipped = await this.prisma.$transaction(
      async (tx) => {
        // Повтор по таймауту может прийти, пока первый запрос ещё пишет
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('sync-merge'), ${userId}::int)`;
        const profile = await tx.sportProfile.findUniqueOrThrow({
          where: { userId },
          select: { activeProgramId: true },
        });
        const known = await this.known(tx, userId, dto);

        let lost = 0;
        for (const program of dto.programs)
          lost += await this.addProgram(tx, userId, program, known);
        if (!profile.activeProgramId) await this.activate(tx, userId, dto);
        for (const workout of dto.workouts)
          lost += await this.addWorkout(tx, userId, workout, known);
        lost += await this.addBodyWeights(tx, userId, dto);
        await this.addFasts(tx, userId, dto);
        await this.addVacuumSessions(tx, userId, dto);
        lost += await this.addPauses(tx, userId, dto);
        lost += await this.addLimitations(tx, userId, dto);
        lost += await this.addStretching(tx, userId, dto, known);
        lost += await this.foreignRows(tx, userId, dto);
        if (dto.workouts.length) await this.planDays.recalcStreak(userId, tx);
        return lost;
      },
      { timeout: 60_000 },
    );
    this.logger.log(
      `Слияние записей гостя: userId=${userId}, программ=${dto.programs.length}, тренировок=${dto.workouts.length}, взвешиваний=${dto.bodyWeights.length}, не перенесено=${skipped}`,
    );
    return skipped;
  }

  // ── Справочник ──────────────────────────────────────────────────────────

  private async known(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<Known> {
    const exerciseIds = [
      ...dto.programs.flatMap((p) =>
        p.complexes.flatMap((c) => c.items.map((i) => i.exerciseId)),
      ),
      ...dto.workouts.flatMap((w) =>
        w.items.flatMap((i) => [i.exerciseId, i.replacedExerciseId ?? 0]),
      ),
    ];
    const stretchIds = [
      ...dto.workouts.flatMap((w) => w.stretches.map((s) => s.stretchId)),
      ...dto.stretchExclusions.map((e) => e.stretchId),
    ];
    const exercises = await tx.exercise.findMany({
      where: {
        id: { in: [...new Set(exerciseIds)] },
        OR: [{ status: 'CATALOG' }, { status: 'DRAFT', authorId: userId }],
      },
      select: { id: true },
    });
    const stretches = await tx.stretch.findMany({
      where: { id: { in: [...new Set(stretchIds)] } },
      select: { id: true },
    });
    return {
      exercises: new Set(exercises.map((e) => e.id)),
      stretches: new Set(stretches.map((s) => s.id)),
    };
  }

  // ── Программы ───────────────────────────────────────────────────────────

  private async addProgram(
    tx: Tx,
    userId: number,
    program: SyncMergeProgramDto,
    known: Known,
  ): Promise<number> {
    const existing = await tx.program.findUnique({
      where: { clientId: program.clientId },
      select: { ownerId: true },
    });
    if (existing)
      return existing.ownerId === userId
        ? this.missingInProgram(tx, userId, program)
        : 1;
    // Только шаблон: id из запроса подделать легко, а «Обновить» скопирует состав источника
    const source = program.sourceProgramId
      ? await tx.program.findFirst({
          where: { id: program.sourceProgramId, isTemplate: true },
          select: { id: true },
        })
      : null;
    const created = await tx.program.create({
      data: {
        clientId: program.clientId,
        name: program.name,
        ownerId: userId,
        sourceProgramId: source?.id ?? null,
        sourceSyncedAt: source ? timeOrNull(program.sourceSyncedAt) : null,
      },
      select: { id: true },
    });

    let lost = 0;
    const ids = new Map<string, number>();
    for (const complex of program.complexes) {
      const items = complex.items.filter((i) =>
        known.exercises.has(i.exerciseId),
      );
      lost += complex.items.length - items.length;
      const row = await tx.complex.create({
        data: {
          programId: created.id,
          clientId: complex.clientId,
          name: complex.name,
          position: complex.position,
          cardioName: complex.cardioName ?? null,
          cardioMinutes: complex.cardioMinutes ?? null,
          warmupMinutes: complex.warmupMinutes ?? null,
          exercises: {
            create: items.map((i) => ({
              clientId: i.clientId,
              exerciseId: i.exerciseId,
              position: i.position,
              sets: i.sets,
              repsMin: i.repsMin,
              repsMax: i.repsMax,
              superset: i.superset ?? null,
              targetWeight: i.targetWeight ?? null,
            })),
          },
        },
        select: { id: true },
      });
      ids.set(complex.clientId, row.id);
    }
    // Варианты — вторым проходом: основной комплекс к этому времени уже заведён
    for (const complex of program.complexes) {
      const base = complex.variantOfClientId
        ? ids.get(complex.variantOfClientId)
        : undefined;
      if (base)
        await tx.complex.update({
          where: { id: ids.get(complex.clientId) },
          data: { variantOfId: base },
        });
    }
    return lost;
  }

  /**
   * Программа уже принята прошлым запросом. Часть её строк могли тогда отбросить или их дописали
   * на телефоне позже — считаем непринятыми, чтобы телефон не удалил копию
   */
  private async missingInProgram(
    tx: Tx,
    userId: number,
    program: SyncMergeProgramDto,
  ): Promise<number> {
    const ids = program.complexes.flatMap((c) => c.items.map((i) => i.clientId));
    const stored = await tx.complexExercise.count({
      where: {
        clientId: { in: ids },
        complex: { program: { ownerId: userId } },
      },
    });
    return ids.length - stored;
  }

  /** Своей активной программы у аккаунта нет — берём гостевую */
  private async activate(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<void> {
    if (!dto.activeProgramClientId) return;
    const program = await tx.program.findFirst({
      where: { clientId: dto.activeProgramClientId, ownerId: userId },
      select: {
        id: true,
        complexes: {
          where: { variantOfId: null },
          orderBy: { position: 'asc' },
          select: { id: true, clientId: true },
        },
      },
    });
    if (!program) return;
    const next =
      program.complexes.find((c) => c.clientId === dto.nextComplexClientId) ??
      program.complexes[0];
    await tx.sportProfile.update({
      where: { userId },
      data: { activeProgramId: program.id, nextComplexId: next?.id ?? null },
    });
  }

  // ── Тренировки ──────────────────────────────────────────────────────────

  private async addWorkout(
    tx: Tx,
    userId: number,
    dto: SyncMergeWorkoutDto,
    known: Known,
  ): Promise<number> {
    const existing = await tx.workout.findUnique({
      where: { clientId: dto.clientId },
      select: { userId: true },
    });
    if (existing)
      return existing.userId === userId
        ? this.missingInWorkout(tx, userId, dto)
        : 1;
    const items = dto.items.filter((i) => known.exercises.has(i.exerciseId));
    const stretches = dto.stretches.filter((s) =>
      known.stretches.has(s.stretchId),
    );

    // Идущая тренировка в аккаунте уже есть: вторую не заводим и чужую не трогаем — гостевую закрываем
    const close =
      dto.status === 'IN_PROGRESS' &&
      !!(await tx.workout.count({ where: { userId, status: 'IN_PROGRESS' } }));
    const status = close ? 'AUTO_CLOSED' : dto.status;
    const lastDone = Math.max(
      Date.parse(dto.startedAt),
      ...items.flatMap((i) =>
        i.sets.flatMap((s) => (s.doneAt ? [Date.parse(s.doneAt)] : [])),
      ),
    );
    const complex = dto.complexClientId
      ? await tx.complex.findFirst({
          where: {
            clientId: dto.complexClientId,
            program: { ownerId: userId },
          },
          select: { id: true },
        })
      : null;
    const workout = await tx.workout.create({
      data: {
        clientId: dto.clientId,
        userId,
        complexId: complex?.id ?? null,
        complexName: dto.complexName,
        cardioName: dto.cardioName ?? null,
        cardioMinutes: dto.cardioMinutes ?? null,
        date: dayOf(dto.date),
        mode: dto.mode,
        status,
        unplanned: dto.unplanned,
        startedAt: new Date(dto.startedAt),
        finishedAt: close ? new Date(lastDone) : timeOrNull(dto.finishedAt),
        warmupMinutes: dto.warmupMinutes ?? null,
        warmupFinishedAt: timeOrNull(dto.warmupFinishedAt),
        cooldownStartedAt: timeOrNull(dto.cooldownStartedAt),
        cooldownFinishedAt: timeOrNull(dto.cooldownFinishedAt),
        heartRateAvg: dto.heartRateAvg ?? null,
        heartRateMax: dto.heartRateMax ?? null,
        calories: dto.calories ?? null,
        exercises: {
          create: items.map((i) => ({
            clientId: i.clientId,
            exerciseId: i.exerciseId,
            position: i.position,
            done: i.done || (close && i.sets.length > 0),
            plannedSets: i.plannedSets,
            repsMin: i.repsMin,
            repsMax: i.repsMax,
            superset: i.superset ?? null,
            targetWeight: i.targetWeight ?? null,
            replacedExerciseId:
              i.replacedExerciseId && known.exercises.has(i.replacedExerciseId)
                ? i.replacedExerciseId
                : null,
            sets: {
              create: [...i.sets]
                .sort((a, b) => a.number - b.number)
                .map((s, index) => ({
                  clientId: s.clientId,
                  number: index + 1,
                  weight: s.weight,
                  reps: s.reps,
                  doneAt: timeOrNull(s.doneAt),
                  workSeconds: s.workSeconds ?? null,
                  restTargetSeconds: s.restTargetSeconds ?? null,
                  reserve: s.reserve ?? null,
                })),
            },
          })),
        },
        stretches: {
          create: stretches.map((s) => ({
            clientId: s.clientId,
            stretchId: s.stretchId,
            block: s.block,
            position: s.position,
          })),
        },
      },
      select: { id: true },
    });
    if (status !== 'IN_PROGRESS')
      await this.markDay(tx, userId, dto, workout.id);
    return (
      dto.items.length - items.length + dto.stretches.length - stretches.length
    );
  }

  /** То же, что у программы: принятая раньше тренировка могла лечь не целиком */
  private async missingInWorkout(
    tx: Tx,
    userId: number,
    dto: SyncMergeWorkoutDto,
  ): Promise<number> {
    const itemIds = dto.items.map((i) => i.clientId);
    const setIds = dto.items.flatMap((i) => i.sets.map((s) => s.clientId));
    const stretchIds = dto.stretches.map((s) => s.clientId);
    const items = await tx.workoutExercise.count({
      where: { clientId: { in: itemIds }, workout: { userId } },
    });
    const sets = await tx.workoutSet.count({
      where: {
        clientId: { in: setIds },
        workoutExercise: { workout: { userId } },
      },
    });
    const stretches = await tx.workoutStretch.count({
      where: { clientId: { in: stretchIds }, workout: { userId } },
    });
    return (
      itemIds.length -
      items +
      setIds.length -
      sets +
      stretchIds.length -
      stretches
    );
  }

  /**
   * День тренировки. Отметку аккаунта с тренировкой не перевешиваем — вторая за дату просто лежит
   * в истории; ждущий и пропущенный день становятся сделанными
   */
  private async markDay(
    tx: Tx,
    userId: number,
    dto: SyncMergeWorkoutDto,
    workoutId: number,
  ): Promise<void> {
    const date = dayOf(dto.date);
    const { count } = await tx.planDay.createMany({
      data: { userId, date, type: dto.dayType, status: 'DONE', workoutId },
      skipDuplicates: true,
    });
    if (count) return;
    await tx.planDay.updateMany({
      where: {
        userId,
        date,
        workoutId: null,
        status: { in: ['PENDING', 'MISSED'] },
      },
      data: { status: 'DONE', workoutId },
    });
  }

  // ── Замеры и режим ──────────────────────────────────────────────────────

  /** Вес за день один: есть свой в аккаунте — остаётся он */
  private async addBodyWeights(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<number> {
    if (!dto.bodyWeights.length) return 0;
    const taken = await tx.bodyWeight.findMany({
      where: {
        userId,
        date: { in: dto.bodyWeights.map((w) => dayOf(w.date)) },
      },
      select: { date: true, value: true, clientId: true },
    });
    await tx.bodyWeight.createMany({
      data: dto.bodyWeights.map((w) => ({
        userId,
        clientId: w.clientId,
        date: dayOf(w.date),
        value: w.value,
      })),
      skipDuplicates: true,
    });
    return dto.bodyWeights.filter((w) =>
      taken.some(
        (row) =>
          +row.date === +dayOf(w.date) &&
          row.clientId !== w.clientId &&
          Math.abs(Number(row.value) - w.value) >= 0.01,
      ),
    ).length;
  }

  /**
   * Голодания — история, переезжают все. Идущее у гостя при идущем в аккаунте закрываем его же
   * началом не будем: двух идущих приложение не пугается, показывает свежее
   */
  private async addFasts(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<void> {
    if (!dto.fasts?.length) return;
    await tx.fast.createMany({
      data: dto.fasts.map((f) => ({
        userId,
        clientId: f.clientId,
        startedAt: new Date(f.startedAt),
        endedAt: f.endedAt ? new Date(f.endedAt) : null,
        targetMinutes: f.targetMinutes,
      })),
      skipDuplicates: true,
    });
  }

  /** Занятия вакуумом — история, переезжают все */
  private async addVacuumSessions(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<void> {
    if (!dto.vacuumSessions?.length) return;
    await tx.vacuumSession.createMany({
      data: dto.vacuumSessions.map((s) => ({
        userId,
        clientId: s.clientId,
        date: dayOf(s.date),
        startedAt: new Date(s.startedAt),
        level: s.level,
        pose: s.pose ?? vacuumPoseByLevel(s.level),
        targetHolds: s.targetHolds,
        targetSeconds: s.targetSeconds,
        holds: s.holds,
      })),
      skipDuplicates: true,
    });
  }

  /** Прошедшие паузы — история. Действующую поверх действующей паузы аккаунта не ставим */
  private async addPauses(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<number> {
    const since = yesterday();
    let lost = 0;
    for (const pause of dto.pauses) {
      if (await tx.pause.count({ where: { clientId: pause.clientId } }))
        continue;
      const endDate = dayOrNull(pause.endDate);
      const expired = !!endDate && endDate < since;
      if (
        !pause.endedAt &&
        !expired &&
        (await tx.pause.count({
          where: {
            userId,
            endedAt: null,
            OR: [{ endDate: null }, { endDate: { gte: since } }],
          },
        }))
      ) {
        lost++;
        continue;
      }
      await tx.pause.create({
        data: {
          clientId: pause.clientId,
          userId,
          startDate: dayOf(pause.startDate),
          endDate,
          origin: pause.origin,
          endedAt: timeOrNull(pause.endedAt) ?? (expired ? endDate : null),
        },
      });
    }
    return lost;
  }

  /** Действующее ограничение того же сустава в аккаунте уже есть — остаётся оно, со своим сроком */
  private async addLimitations(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<number> {
    const since = yesterday();
    let lost = 0;
    for (const row of dto.limitations) {
      if (await tx.limitation.count({ where: { clientId: row.clientId } }))
        continue;
      const endDate = dayOrNull(row.endDate);
      const taken =
        !row.cancelledAt &&
        (!endDate || endDate >= since) &&
        (await tx.limitation.count({
          where: {
            userId,
            jointId: row.jointId,
            cancelledAt: null,
            OR: [{ endDate: null }, { endDate: { gte: since } }],
          },
        }));
      if (taken || !(await tx.joint.count({ where: { id: row.jointId } }))) {
        lost++;
        continue;
      }
      await tx.limitation.create({
        data: {
          clientId: row.clientId,
          userId,
          jointId: row.jointId,
          startDate: dayOf(row.startDate),
          endDate,
          cancelledAt: timeOrNull(row.cancelledAt),
        },
      });
    }
    return lost;
  }

  private async addStretching(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
    known: Known,
  ): Promise<number> {
    await tx.stretchExclusion.createMany({
      data: dto.stretchExclusions
        .filter((e) => known.stretches.has(e.stretchId))
        .map((e) => ({ userId, clientId: e.clientId, stretchId: e.stretchId })),
      skipDuplicates: true,
    });
    if (!dto.stretchSessions.length) return 0;
    const routines = await tx.stretchRoutine.findMany({ select: { id: true } });
    const ids = new Set(routines.map((r) => r.id));
    await tx.stretchSession.createMany({
      data: dto.stretchSessions.map((s) => ({
        userId,
        clientId: s.clientId,
        routineId: s.routineId && ids.has(s.routineId) ? s.routineId : null,
        routineName: s.routineName,
        date: dayOf(s.date),
        startedAt: new Date(s.startedAt),
        finishedAt: timeOrNull(s.finishedAt),
      })),
      skipDuplicates: true,
    });
    return 0;
  }

  /**
   * Замеры и режим с чужим clientId (перенос начинали в другой аккаунт) молча пропускаются
   * при вставке — без этого телефон удалил бы копию
   */
  private async foreignRows(
    tx: Tx,
    userId: number,
    dto: SyncMergeDto,
  ): Promise<number> {
    const where = (rows: { clientId: string }[]) => ({
      clientId: { in: rows.map((r) => r.clientId) },
      userId: { not: userId },
    });
    const counts = [
      await tx.bodyWeight.count({ where: where(dto.bodyWeights) }),
      await tx.fast.count({ where: where(dto.fasts ?? []) }),
      await tx.pause.count({ where: where(dto.pauses) }),
      await tx.limitation.count({ where: where(dto.limitations) }),
      await tx.stretchExclusion.count({ where: where(dto.stretchExclusions) }),
      await tx.stretchSession.count({ where: where(dto.stretchSessions) }),
      await tx.vacuumSession.count({
        where: where(dto.vacuumSessions ?? []),
      }),
    ];
    return counts.reduce((sum, count) => sum + count, 0);
  }
}
