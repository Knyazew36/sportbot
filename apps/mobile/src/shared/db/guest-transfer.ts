import { asc, count, eq, lt, min } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import type { CreateDraftDto } from '@sportbot/api/generated/model';
import type { GuestMergeData } from '@sportbot/api/entities/guest-transfer';
import { newClientId } from '@sportbot/api/entities/workout';

import { readIssues } from '@/shared/sync/apply-push';
import { SYNC_ISSUES_KEEP } from '@/shared/sync/constants';
import { pendingCount } from '@/shared/sync/outbox';

import { replaceLocalId } from './replace-local-id';
import { copyGuestDbTo, copyGuestDbToKept, type DbKey, GUEST_DB_KEY, type LocalDb, openLocalDb, readKeptDb } from './client';
import { GUEST_NAME } from './guest-profile';
import { META_KEYS, readMeta, writeMeta } from './meta';
import migrations from './migrations/migrations';
import * as t from './schema';

// Перенос гостевой базы в базу аккаунта. Экранов на этих базах может не быть, поэтому миграции — здесь

/**
 * Своя запись гостя, уже заведённая на сервере. Гостевую базу не переписываем: пока перенос не закончен,
 * запись должна остаться «своей» (отрицательный id) — иначе её сотрёт синк справочника гостя
 */
export type OwnUpload = { kind: 'exercise' | 'stretch'; localId: number; serverId: number };

/** Ключи очереди и пачки слияния, под которыми лежит id записи */
const ID_KEYS = {
  exercise: ['exerciseId', 'replacedExerciseId', 'exerciseIds'],
  stretch: ['stretchId', 'nextStretchId', 'stretchIds'],
};

const uploadsOf = (db: LocalDb): OwnUpload[] => JSON.parse(readMeta(db, META_KEYS.ownUploads) ?? '[]') as OwnUpload[];

/** Серверные id вместо телефонных везде, где на запись ссылаются, включая очередь */
const applyOwnIds = (db: LocalDb, uploads: OwnUpload[]): void =>
  db.transaction((tx) => {
    for (const { kind, localId, serverId } of uploads) {
      if (kind === 'exercise') {
        tx.update(t.exercises).set({ id: serverId }).where(eq(t.exercises.id, localId)).run();
        tx.update(t.complexExercises).set({ exerciseId: serverId }).where(eq(t.complexExercises.exerciseId, localId)).run();
        tx.update(t.workoutExercises).set({ exerciseId: serverId }).where(eq(t.workoutExercises.exerciseId, localId)).run();
        tx.update(t.workoutExercises)
          .set({ replacedExerciseId: serverId })
          .where(eq(t.workoutExercises.replacedExerciseId, localId))
          .run();
      } else {
        tx.update(t.stretches).set({ id: serverId }).where(eq(t.stretches.id, localId)).run();
        tx.update(t.workoutStretches).set({ stretchId: serverId }).where(eq(t.workoutStretches.stretchId, localId)).run();
        tx.update(t.stretchExclusions).set({ stretchId: serverId }).where(eq(t.stretchExclusions.stretchId, localId)).run();
      }
      for (const op of tx.select().from(t.outbox).all()) {
        const payload = replaceLocalId(op.payload, ID_KEYS[kind], localId, serverId) as Record<string, unknown>;
        tx.update(t.outbox).set({ payload }).where(eq(t.outbox.opId, op.opId)).run();
      }
    }
  });

export const readOwnUploads = async (): Promise<OwnUpload[]> => uploadsOf(await openMigrated(GUEST_DB_KEY));

export const saveOwnUpload = async (upload: OwnUpload): Promise<void> => {
  const db = await openMigrated(GUEST_DB_KEY);
  const rest = uploadsOf(db).filter((u) => u.kind !== upload.kind || u.localId !== upload.localId);
  writeMeta(db, META_KEYS.ownUploads, JSON.stringify([...rest, upload]));
};

const openMigrated = async (key: DbKey): Promise<LocalDb> => {
  const db = openLocalDb(key);
  await migrate(db, migrations);
  return db;
};

// Всё, что человек завёл сам: настройки и пустой профиль записями не считаются
const RECORD_TABLES = [
  t.bodyWeights,
  t.fasts,
  t.limitations,
  t.pauses,
  t.stretchSessions,
  t.stretchExclusions,
  t.vacuumSessions,
] as const;

export type GuestData = {
  workouts: number;
  /** День первой тренировки, YYYY-MM-DD */
  since: string | null;
  programs: number;
  /** Тренировки, программы, вес, ограничения, паузы, растяжка и вакуум вместе */
  records: number;
  /** Неотправленные операции: всё, что гость сделал, лежит в очереди */
  ops: number;
};

export const readGuestData = async (): Promise<GuestData> => {
  const db = await openMigrated(GUEST_DB_KEY);
  const workouts = db.select({ n: count(), since: min(t.workouts.date) }).from(t.workouts).get();
  const programs = db.select({ n: count() }).from(t.programs).get()?.n ?? 0;
  const other = RECORD_TABLES.reduce((sum, table) => sum + (db.select({ n: count() }).from(table).get()?.n ?? 0), 0);
  const own = [t.exercises, t.stretches].reduce(
    (sum, table) => sum + (db.select({ n: count() }).from(table).where(lt(table.id, 0)).get()?.n ?? 0),
    0,
  );
  return {
    workouts: workouts?.n ?? 0,
    since: workouts?.since ?? null,
    programs,
    records: (workouts?.n ?? 0) + programs + other + own,
    ops: pendingCount(db),
  };
};

/** Есть ли в базе аккаунта на этом телефоне то, что ещё не ушло на сервер */
export const hasAccountPending = async (userId: number): Promise<boolean> =>
  pendingCount(await openMigrated(userId)) > 0;

/**
 * Гостевую базу — к виду базы аккаунта, ещё до копирования: тогда копия сразу готова, и после неё
 * нечего доделывать. Гостю эти правки не мешают, если копирование не случится.
 * Без курсоров первый синк заберёт всё заново — и справочник с черновиками аккаунта тоже.
 * Имя по умолчанию не должно ни уехать на сервер, ни показаться вместо имени аккаунта
 */
const prepareGuestDb = (db: LocalDb, accountName: string): void =>
  db.transaction((tx) => {
    for (const key of [
      META_KEYS.cursor,
      META_KEYS.catalogCursor,
      META_KEYS.catalogRefsHash,
      META_KEYS.profileHash,
      META_KEYS.syncedAt,
      META_KEYS.issues,
      META_KEYS.transferRejected,
    ])
      tx.delete(t.meta).where(eq(t.meta.key, key)).run();
    // Метка одна на всю жизнь гостевой базы: нет её в базе аккаунта — значит, не легла ни одна попытка
    if (!readMeta(tx, META_KEYS.transferId)) writeMeta(tx, META_KEYS.transferId, newClientId());

    for (const op of tx.select().from(t.outbox).where(eq(t.outbox.type, 'profile.update')).all()) {
      if (op.payload.displayName !== GUEST_NAME) continue;
      const { displayName: _, ...payload } = op.payload;
      if (Object.keys(payload).length)
        tx.update(t.outbox).set({ payload }).where(eq(t.outbox.opId, op.opId)).run();
      else tx.delete(t.outbox).where(eq(t.outbox.opId, op.opId)).run();
    }
    // Аккаунт перед переносом могли стереть вместе с занятиями из прерванного слияния: сервер не должен
    // принять след этого стирания за удаление занятия человеком и пропустить гостевую запись
    for (const op of tx.select().from(t.outbox).where(eq(t.outbox.type, 'vacuum.save')).all())
      tx.update(t.outbox).set({ payload: { ...op.payload, fromGuest: true } }).where(eq(t.outbox.opId, op.opId)).run();
    if (accountName) tx.update(t.profile).set({ displayName: accountName }).where(eq(t.profile.displayName, GUEST_NAME)).run();
  });

/** Лежит ли гостевая база в базе аккаунта. Бросает, если это не проверить */
export const isGuestCopied = async (userId: number): Promise<boolean> => {
  const id = readMeta(await openMigrated(GUEST_DB_KEY), META_KEYS.transferId);
  if (!id) return false;
  return readMeta(await openMigrated(userId), META_KEYS.transferId) === id;
};

/**
 * Гостевые строки и очередь становятся базой аккаунта; отдаёт метку копии. Бросает, если копия
 * не легла или это не проверить, — что из двух, скажет isGuestCopied
 */
export const moveGuestDb = async (userId: number, accountName: string): Promise<string> => {
  const guest = await openMigrated(GUEST_DB_KEY);
  // Пустой источник (файл пропал) поверх базы аккаунта не копируем
  if (!guest.select({ id: t.profile.id }).from(t.profile).get()) throw new Error('Гостевая база пуста');
  prepareGuestDb(guest, accountName);
  const id = readMeta(guest, META_KEYS.transferId)!;
  copyGuestDbTo(userId);
  // Занятую базу SQLite молча не копирует — проверяем, что метка доехала
  const account = openLocalDb(userId);
  if (readMeta(account, META_KEYS.transferId) !== id) throw new Error('Копия базы не легла');
  applyOwnIds(account, uploadsOf(guest));
  return id;
};

/** Запасная копия гостевой базы перед тем, как убрать саму гостевую */
export const keepGuestCopy = (id: string): void => {
  copyGuestDbToKept(id);
  if (readKeptDb(id, (db) => readMeta(db, META_KEYS.transferId)) !== id) throw new Error('Запасная копия не легла');
};

/** Всё, что гость сделал, в том виде, в каком есть сейчас. Настройки не берём: они из аккаунта */
const readSnapshot = (db: LocalDb): GuestMergeData => {
  const profile = db.select().from(t.profile).get();
  const complexes = db.select().from(t.complexes).orderBy(asc(t.complexes.position)).all();
  const complexItems = db.select().from(t.complexExercises).orderBy(asc(t.complexExercises.position)).all();
  const items = db.select().from(t.workoutExercises).orderBy(asc(t.workoutExercises.position)).all();
  const sets = db.select().from(t.workoutSets).orderBy(asc(t.workoutSets.number)).all();
  const stretches = db.select().from(t.workoutStretches).orderBy(asc(t.workoutStretches.position)).all();
  const dayTypes = new Map(
    db
      .select()
      .from(t.planDays)
      .all()
      .map((day) => [day.date, day.type]),
  );

  return {
    programs: db
      .select()
      .from(t.programs)
      .all()
      .map((program) => ({
        clientId: program.clientId,
        name: program.name,
        sourceProgramId: program.sourceProgramId,
        sourceSyncedAt: program.sourceSyncedAt,
        complexes: complexes
          .filter((c) => c.programClientId === program.clientId)
          .map((c) => ({
            clientId: c.clientId,
            name: c.name,
            position: c.position,
            cardioName: c.cardioName,
            cardioMinutes: c.cardioMinutes,
            warmupMinutes: c.warmupMinutes,
            variantOfClientId: c.variantOfClientId,
            items: complexItems
              .filter((i) => i.complexClientId === c.clientId)
              .map((i) => ({
                clientId: i.clientId,
                exerciseId: i.exerciseId,
                position: i.position,
                sets: i.sets,
                repsMin: i.repsMin,
                repsMax: i.repsMax,
                superset: i.superset,
                targetWeight: i.targetWeight,
              })),
          })),
      })),
    workouts: db
      .select()
      .from(t.workouts)
      .orderBy(asc(t.workouts.startedAt))
      .all()
      .map((w) => ({
        clientId: w.clientId,
        complexClientId: w.complexClientId,
        complexName: w.complexName,
        cardioName: w.cardioName,
        cardioMinutes: w.cardioMinutes,
        date: w.date,
        dayType: dayTypes.get(w.date) ?? 'PLANNED',
        mode: w.mode,
        status: w.status,
        unplanned: w.unplanned,
        startedAt: w.startedAt,
        finishedAt: w.finishedAt,
        warmupMinutes: w.warmupMinutes,
        warmupFinishedAt: w.warmupFinishedAt,
        cooldownStartedAt: w.cooldownStartedAt,
        cooldownFinishedAt: w.cooldownFinishedAt,
        heartRateAvg: w.heartRateAvg,
        heartRateMax: w.heartRateMax,
        calories: w.calories,
        items: items
          .filter((i) => i.workoutClientId === w.clientId)
          .map((i) => ({
            clientId: i.clientId,
            exerciseId: i.exerciseId,
            position: i.position,
            done: i.done,
            plannedSets: i.plannedSets,
            repsMin: i.repsMin,
            repsMax: i.repsMax,
            superset: i.superset,
            targetWeight: i.targetWeight,
            replacedExerciseId: i.replacedExerciseId,
            sets: sets
              .filter((s) => s.workoutExerciseClientId === i.clientId)
              .map((s) => ({
                clientId: s.clientId,
                number: s.number,
                weight: s.weight,
                reps: s.reps,
                doneAt: s.doneAt,
                workSeconds: s.workSeconds,
                restTargetSeconds: s.restTargetSeconds,
                reserve: s.reserve,
              })),
          })),
        stretches: stretches
          .filter((s) => s.workoutClientId === w.clientId)
          .map((s) => ({ clientId: s.clientId, stretchId: s.stretchId, block: s.block, position: s.position })),
      })),
    bodyWeights: db
      .select()
      .from(t.bodyWeights)
      .all()
      .map((b) => ({ clientId: b.clientId, date: b.date, value: b.value })),
    fasts: db
      .select()
      .from(t.fasts)
      .all()
      .map((f) => ({ clientId: f.clientId, startedAt: f.startedAt, endedAt: f.endedAt, targetMinutes: f.targetMinutes })),
    pauses: db
      .select()
      .from(t.pauses)
      .all()
      .map((p) => ({
        clientId: p.clientId,
        startDate: p.startDate,
        endDate: p.endDate,
        origin: p.origin,
        endedAt: p.endedAt,
      })),
    limitations: db
      .select()
      .from(t.limitations)
      .all()
      .map((l) => ({
        clientId: l.clientId,
        jointId: l.jointId,
        startDate: l.startDate,
        endDate: l.endDate,
        cancelledAt: l.cancelledAt,
      })),
    stretchExclusions: db
      .select()
      .from(t.stretchExclusions)
      .all()
      .map((e) => ({ clientId: e.clientId, stretchId: e.stretchId })),
    stretchSessions: db
      .select()
      .from(t.stretchSessions)
      .all()
      .map((s) => ({
        clientId: s.clientId,
        routineId: s.routineId,
        routineName: s.routineName,
        date: s.date,
        startedAt: s.startedAt,
        finishedAt: s.finishedAt,
      })),
    vacuumSessions: db
      .select()
      .from(t.vacuumSessions)
      .all()
      .map((v) => ({
        clientId: v.clientId,
        date: v.date,
        startedAt: v.startedAt,
        level: v.level,
        pose: v.pose,
        targetHolds: v.targetHolds,
        targetSeconds: v.targetSeconds,
        holds: v.holds,
      })),
    activeProgramClientId: profile?.activeProgramClientId ?? null,
    nextComplexClientId: profile?.nextComplexClientId ?? null,
  };
};

export const readGuestSnapshot = async (): Promise<GuestMergeData> => {
  const db = await openMigrated(GUEST_DB_KEY);
  return uploadsOf(db).reduce(
    (data, { kind, localId, serverId }) => replaceLocalId(data, ID_KEYS[kind], localId, serverId) as GuestMergeData,
    readSnapshot(db),
  );
};

/** Запасная копия после слияния: метка та же, что у переноса, — база аккаунта тут не подменяется */
export const keepMergedGuestCopy = async (): Promise<string> => {
  const guest = await openMigrated(GUEST_DB_KEY);
  const id = readMeta(guest, META_KEYS.transferId) ?? newClientId();
  writeMeta(guest, META_KEYS.transferId, id);
  keepGuestCopy(id);
  return id;
};

/**
 * База аккаунта после слияния: без курсора следующий pull — полный снимок, и запасная копия живёт,
 * пока он не пройдёт. Неотправленное в ней остаётся. Не всё перенесённое видно в «Я → Офлайн»
 */
export const resyncAfterMerge = async (userId: number, skipped: number): Promise<void> => {
  const db = await openMigrated(userId);
  db.delete(t.meta).where(eq(t.meta.key, META_KEYS.cursor)).run();
  if (!skipped) return;
  const issue = {
    at: new Date().toISOString(),
    type: 'merge',
    reason: `Не перенесено записей: ${skipped}. За эти даты в аккаунте уже есть свои или их больше нет в справочнике`,
  };
  writeMeta(db, META_KEYS.issues, JSON.stringify([issue, ...readIssues(db)].slice(0, SYNC_ISSUES_KEEP)));
};

/** Свои упражнения гостя, ещё не заведённые на сервере, — телом запроса на черновик */
export const readGuestExercises = async (): Promise<{ localId: number; body: CreateDraftDto }[]> => {
  const db = await openMigrated(GUEST_DB_KEY);
  return db
    .select()
    .from(t.exercises)
    .where(lt(t.exercises.id, 0))
    .all()
    .map((e) => ({
      localId: e.id,
      body: {
        kind: 'exercise' as const,
        name: e.name,
        technique: e.technique ?? undefined,
        steps: e.steps,
        mistakes: e.mistakes,
        videoUrl: e.videoUrl ?? undefined,
        equipment: e.equipment ?? undefined,
        measure: e.measure,
        weightMode: e.weightMode,
        primary: e.muscles.filter((m) => m.role === 'PRIMARY').map((m) => m.muscleId),
        secondary: e.muscles.filter((m) => m.role === 'SECONDARY').map((m) => m.muscleId),
        jointIds: e.jointIds,
      },
    }));
};

/** Свои растяжки гостя — так же */
export const readGuestStretches = async (): Promise<{ localId: number; body: CreateDraftDto }[]> => {
  const db = await openMigrated(GUEST_DB_KEY);
  return db
    .select()
    .from(t.stretches)
    .where(lt(t.stretches.id, 0))
    .all()
    .map((s) => ({
      localId: s.id,
      body: {
        kind: 'stretch' as const,
        name: s.name,
        primary: s.muscleIds,
        technique: s.howTo ?? undefined,
        steps: s.steps,
        mistakes: s.mistakes,
        holdSeconds: s.holdSeconds,
        perSide: s.perSide,
      },
    }));
};
