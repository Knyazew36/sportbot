import { randomUUID } from 'node:crypto';
import { ValidationPipe } from '@nestjs/common';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from 'prisma/prisma.service';

import { resetDatabase } from '../../server/test/support/harness';
import { createAthlete } from '../../server/test/support/fixtures';
import { PlanDayService } from '../../server/src/plan/plan-day.service';
import { ProfileService } from '../../server/src/profile/profile.service';
import { SyncMergeDto } from '../../server/src/sync/dto/merge/sync-merge.dto';
import { SyncMergeService } from '../../server/src/sync/sync-merge.service';
import { SyncPushService } from '../../server/src/sync/sync-push.service';
import { VacuumSyncService } from '../../server/src/vacuum/vacuum-sync.service';
import { VacuumService } from '../../server/src/vacuum/vacuum.service';

import { newPhone } from './support/expo-sqlite';

// ── Подмены: сеть и нативные модули ─────────────────────────────────────────

const net = vi.hoisted(() => ({
  summary: { empty: false, name: 'Аккаунт' },
  merge: (async () => ({ skipped: 0 })) as (chunk: unknown) => Promise<{ skipped: number }>,
  kv: new Map<string, string>(),
}));

vi.mock('@sportbot/api/entities/guest-transfer', () => ({
  fetchAccountSummary: async () => net.summary,
  mergeGuestRecords: (chunk: unknown) => net.merge(chunk),
}));
vi.mock('@sportbot/api/entities/workout', () => ({ newClientId: () => randomUUID() }));
vi.mock('@sportbot/api/client', () => ({ getAccessToken: () => 'token', subscribeSession: () => () => {} }));
vi.mock('@/shared/lib/storage', () => {
  const storage = {
    getString: (key: string) => net.kv.get(key),
    set: (key: string, value: string) => void net.kv.set(key, value),
    remove: (key: string) => void net.kv.delete(key),
    getAllKeys: () => [...net.kv.keys()],
  };
  return {
    storage,
    storageJson: {
      get: (key: string) => (net.kv.has(key) ? JSON.parse(net.kv.get(key)!) : undefined),
      set: (key: string, value: unknown) => storage.set(key, JSON.stringify(value)),
      remove: storage.remove,
    },
  };
});
vi.mock('@/shared/api', async () => ({
  forgetGuest: (await import('@/shared/api/model/guest')).forgetGuest,
  getApiErrorStatus: (error: { status?: number }) => error.status,
}));
vi.mock('@/shared/api/query-client', () => ({ queryClient: { removeQueries: () => {} } }));
vi.mock('@/shared/local/local-query', () => ({ LOCAL_ROOT: 'local' }));
vi.mock('@/shared/sync/engine', () => ({ whenSyncIdle: async () => {} }));
vi.mock('@/shared/ui/kit/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// ── Сервер ──────────────────────────────────────────────────────────────────

let prisma: PrismaService;
let service: SyncMergeService;
let userId = 0;
let exerciseId = 0;
let jointId = 0;
let requests = 0;

const pipe = new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true });

/** То, что делает POST /sync/merge: тело по проводу, проверка DTO, сервис */
const serverMerge = async (chunk: unknown) => {
  requests++;
  const dto = (await pipe.transform(JSON.parse(JSON.stringify(chunk)), {
    type: 'body',
    metatype: SyncMergeDto,
  })) as SyncMergeDto;
  return { skipped: await service.merge(userId, dto) };
};

beforeAll(() => {
  prisma = new PrismaService();
  service = new SyncMergeService(prisma, new PlanDayService(prisma));
});
afterAll(() => prisma.$disconnect());

// ── Телефон ─────────────────────────────────────────────────────────────────

const load = async () => ({
  transfer: await import('@/features/guest-transfer/transfer'),
  kept: await import('@/features/guest-transfer/kept'),
  client: await import('@/shared/db/client'),
  meta: await import('@/shared/db/meta'),
  copies: await import('@/shared/api/model/guest-copies'),
  guest: await import('@/shared/api/model/guest'),
  state: await import('@/shared/api/model/guest-transfer'),
  push: await import('@/shared/sync/apply-push'),
  outbox: await import('@/shared/sync/outbox'),
  vacuum: await import('@/shared/local/entities/vacuum/write-vacuum'),
  migrations: (await import('@/shared/db/migrations/migrations')).default,
  t: await import('@/shared/db/schema'),
});
let phone: Awaited<ReturnType<typeof load>>;

beforeEach(async () => {
  await resetDatabase(prisma);
  net.kv.clear();
  net.summary = { empty: false, name: 'Аккаунт' };
  net.merge = serverMerge;
  requests = 0;
  newPhone();
  vi.resetModules();
  phone = await load();
  userId = (await createAthlete(prisma)).userId;
  exerciseId = (await prisma.exercise.findFirstOrThrow()).id;
  jointId = (await prisma.joint.create({ data: { code: 'knee', name: 'Колено' } })).id;
});

const open = async (key: number | 'guest') => {
  const db = phone.client.openLocalDb(key);
  await migrate(db, phone.migrations);
  return db;
};

const at = (date: string, time = '10:00') => `${date}T${time}:00.000Z`;
const day = (date: string) => new Date(`${date}T00:00:00.000Z`);

type GuestOptions = { dates?: string[]; weights?: [string, number][]; status?: 'FINISHED' | 'IN_PROGRESS'; sets?: number };

/** Гость: программа из двух комплексов (второй — вариант), тренировки с подходами, замеры и режим */
const seedGuest = async ({
  dates = ['2026-03-02', '2026-03-04'],
  weights = [['2026-03-02', 90]],
  status = 'FINISHED',
  sets = 3,
}: GuestOptions = {}) => {
  phone.guest.enterGuest();
  phone.guest.leaveGuest();
  const db = await open('guest');
  const { t } = phone;
  const now = at('2026-03-01');
  const [program, base, variant] = [randomUUID(), randomUUID(), randomUUID()];
  (await import('@/shared/db/guest-profile')).seedGuestProfile(db);
  db.update(t.profile).set({ activeProgramClientId: program, nextComplexClientId: base, restSeconds: 33 }).run();
  db.insert(t.programs)
    .values({ clientId: program, name: 'Программа', contentUpdatedAt: now, publication: 'DRAFT', createdAt: now, updatedAt: now })
    .run();
  for (const [clientId, position, variantOfClientId] of [
    [base, 0, null],
    [variant, 1, base],
  ] as const) {
    db.insert(t.complexes)
      .values({ clientId, programClientId: program, name: `К${position}`, position, variantOfClientId, updatedAt: now })
      .run();
    db.insert(t.complexExercises)
      .values({ clientId: randomUUID(), complexClientId: clientId, exerciseId, position: 0, sets: 3, repsMin: 8, repsMax: 12, updatedAt: now })
      .run();
  }
  for (const date of dates) {
    const workout = randomUUID();
    const item = randomUUID();
    const done = status === 'FINISHED';
    db.insert(t.workouts)
      .values({
        clientId: workout,
        complexClientId: base,
        complexName: 'К0',
        date,
        mode: 'DETAILED',
        status,
        unplanned: false,
        startedAt: at(date),
        finishedAt: done ? at(date, '11:00') : null,
        updatedAt: now,
      })
      .run();
    db.insert(t.workoutExercises)
      .values({ clientId: item, workoutClientId: workout, exerciseId, position: 0, done, plannedSets: 3, repsMin: 8, repsMax: 12, updatedAt: now })
      .run();
    for (let number = 1; number <= sets; number++)
      db.insert(t.workoutSets)
        .values({ clientId: randomUUID(), workoutExerciseClientId: item, number, weight: 22.5, reps: 10, doneAt: at(date, '10:30'), updatedAt: now })
        .run();
    db.insert(t.planDays).values({ clientId: randomUUID(), date, type: 'PLANNED', status: done ? 'DONE' : 'PENDING', workoutClientId: workout, updatedAt: now }).run();
    db.transaction((tx) => phone.outbox.enqueue(tx, { type: 'workout.finish', entity: 'Workout', clientId: workout, payload: {} }));
  }
  for (const [date, value] of weights)
    db.insert(t.bodyWeights).values({ clientId: randomUUID(), date, value, updatedAt: now }).run();
  db.insert(t.pauses)
    .values({ clientId: randomUUID(), startDate: '2026-02-01', endDate: '2026-02-05', origin: 'MANUAL', endedAt: at('2026-02-05'), updatedAt: now })
    .run();
  db.insert(t.limitations)
    .values({ clientId: randomUUID(), jointId, startDate: '2026-02-01', cancelledAt: at('2026-02-05'), updatedAt: now })
    .run();
  db.insert(t.stretchSessions)
    .values({ clientId: randomUUID(), routineName: 'Спина', date: '2026-03-03', startedAt: at('2026-03-03'), updatedAt: now })
    .run();
};

const seedAccountWorkout = (date: string, status: 'FINISHED' | 'IN_PROGRESS' = 'FINISHED') =>
  prisma.workout.create({
    data: { userId, complexName: 'А', date: day(date), mode: 'DETAILED', status, startedAt: new Date(at(date, '08:00')) },
  });

const counts = async () => ({
  programs: await prisma.program.count({ where: { ownerId: userId } }),
  complexes: await prisma.complex.count({ where: { program: { ownerId: userId } } }),
  workouts: await prisma.workout.count({ where: { userId } }),
  sets: await prisma.workoutSet.count(),
  weights: await prisma.bodyWeight.count({ where: { userId } }),
  pauses: await prisma.pause.count({ where: { userId } }),
  limitations: await prisma.limitation.count({ where: { userId } }),
  stretchSessions: await prisma.stretchSession.count({ where: { userId } }),
});

/** Аккаунт из фикстуры (программа, два комплекса) плюс всё гостевое */
const MERGED_COUNTS = {
  programs: 2,
  complexes: 4,
  workouts: 3,
  sets: 6,
  weights: 2,
  pauses: 1,
  limitations: 1,
  stretchSessions: 1,
};

const choose = (type: 'merge' | 'replace') => phone.state.setTransferRequest(userId, { type, name: 'Аккаунт' });
const run = (reset: () => Promise<unknown> = async () => {}, retry = false) => phone.transfer.runTransfer(userId, reset, retry);
const offline = () => Promise.reject(new Error('Network Error'));
const seedBoth = async () => {
  await seedGuest();
  await seedAccountWorkout('2026-03-09');
  await prisma.bodyWeight.create({ data: { userId, date: day('2026-03-09'), value: 88 } });
};

// ── Пустой аккаунт ──────────────────────────────────────────────────────────

describe('пустой аккаунт', () => {
  it('записи и очередь гостя переезжают в базу аккаунта, копия остаётся', async () => {
    await seedGuest();
    net.summary = { empty: true, name: 'Аккаунт' };

    expect(await run()).toBeNull();

    const db = await open(userId);
    expect(db.select().from(phone.t.workouts).all()).toHaveLength(2);
    expect(db.select().from(phone.t.workoutSets).all()).toHaveLength(6);
    expect(phone.outbox.pendingCount(db)).toBe(2);
    expect(db.select().from(phone.t.profile).get()?.displayName).toBe('Аккаунт');
    expect(phone.guest.hasGuestData()).toBe(false);
    expect(phone.copies.listKeptCopies()).toEqual([expect.objectContaining({ userId, rejected: false })]);
  });

  it('сервер отклонил операцию — запасная копия не удаляется', async () => {
    await seedGuest();
    net.summary = { empty: true, name: 'Аккаунт' };
    await run();
    const db = await open(userId);
    const sent = phone.push.nextBatch(db);
    phone.push.applyPush(
      db,
      sent,
      sent.map((op) => ({ opId: op.opId, status: 'rejected' as const, reason: 'нет', ids: null })),
    );
    phone.meta.writeMeta(db, phone.meta.META_KEYS.cursor, at('2026-03-10'));

    phone.kept.settleKeptCopies(db, userId);

    const [copy] = phone.copies.listKeptCopies();
    expect(copy).toMatchObject({ rejected: true });
    expect(phone.client.readKeptDb(copy!.id, (k) => k.select().from(phone.t.workouts).all())).toHaveLength(2);
  });
});

// ── Объединение ─────────────────────────────────────────────────────────────

describe('объединить', () => {
  it('данные есть в обоих: складываются, настройки и активная программа — из аккаунта', async () => {
    await seedBoth();
    const before = await prisma.sportProfile.findUniqueOrThrow({ where: { userId } });
    const account = await open(userId);
    account.transaction((tx) =>
      phone.outbox.enqueue(tx, { type: 'profile.update', entity: 'SportProfile', clientId: randomUUID(), payload: { restSeconds: 120 } }),
    );
    choose('merge');

    expect(await run()).toBeNull();

    expect(await counts()).toEqual(MERGED_COUNTS);
    const after = await prisma.sportProfile.findUniqueOrThrow({ where: { userId } });
    expect(after).toMatchObject({
      restSeconds: before.restSeconds,
      activeProgramId: before.activeProgramId,
      nextComplexId: before.nextComplexId,
    });
    const variant = await prisma.complex.findFirstOrThrow({ where: { variantOfId: { not: null } }, include: { variantOf: true } });
    expect(variant.variantOf?.name).toBe('К0');
    expect((await prisma.workout.findFirstOrThrow({ where: { date: day('2026-03-02') }, include: { planDay: true, complex: true } }))).toMatchObject({
      planDay: { status: 'DONE' },
      complex: { name: 'К0' },
    });
    // Неотправленное аккаунта на телефоне не потерялось
    expect(phone.outbox.pendingCount(account)).toBe(1);
    expect(phone.guest.hasGuestData()).toBe(false);
  });

  it('копия гостя живёт до полного обмена и удаляется после него', async () => {
    await seedBoth();
    const account = await open(userId);
    phone.meta.writeMeta(account, phone.meta.META_KEYS.cursor, at('2026-03-01'));
    choose('merge');
    await run();

    // Курсор сброшен: следующий pull — полный снимок, до него копия на месте
    phone.kept.settleKeptCopies(account, userId);
    expect(phone.copies.listKeptCopies()).toHaveLength(1);

    phone.meta.writeMeta(account, phone.meta.META_KEYS.cursor, at('2026-03-10'));
    phone.kept.settleKeptCopies(account, userId);
    expect(phone.copies.listKeptCopies()).toHaveLength(0);
  });

  it('сервер не принял часть записей — копия остаётся, причина видна в «Офлайне»', async () => {
    await seedGuest({ weights: [['2026-03-02', 90]] });
    await prisma.bodyWeight.create({ data: { userId, date: day('2026-03-02'), value: 70 } });
    choose('merge');

    expect(await run()).toBeNull();

    expect(Number((await prisma.bodyWeight.findFirstOrThrow()).value)).toBe(70);
    const [copy] = phone.copies.listKeptCopies();
    expect(copy).toMatchObject({ rejected: true });
    expect(phone.client.readKeptDb(copy!.id, (k) => k.select().from(phone.t.bodyWeights).get()?.value)).toBe(90);
    const account = await open(userId);
    expect(phone.push.readIssues(account)).toHaveLength(1);
    phone.meta.writeMeta(account, phone.meta.META_KEYS.cursor, at('2026-03-10'));
    phone.kept.settleKeptCopies(account, userId);
    expect(phone.copies.listKeptCopies()).toHaveLength(1);
  });

  it('упражнения нет в справочнике — тренировка переносится без него, копия остаётся', async () => {
    await seedGuest({ dates: ['2026-03-02'] });
    const db = await open('guest');
    db.update(phone.t.workoutExercises).set({ exerciseId: 999_999 }).run();
    choose('merge');

    expect(await run()).toBeNull();

    expect(await prisma.workout.count({ where: { userId } })).toBe(1);
    expect(phone.copies.listKeptCopies()[0]).toMatchObject({ rejected: true });
  });
});

// ── Обрыв сети ──────────────────────────────────────────────────────────────

describe('обрыв сети при объединении', () => {
  it('запрос не дошёл: записи на телефоне целы, повтор переносит всё', async () => {
    await seedBoth();
    net.merge = offline;
    choose('merge');

    expect(await run()).toBe('merge');
    expect(phone.guest.hasGuestData()).toBe(true);
    expect(phone.state.readTransferMark()).toMatchObject({ step: 'merge', userId });
    expect((await counts()).workouts).toBe(1);

    net.merge = serverMerge;
    expect(await run()).toBeNull();
    expect(await counts()).toEqual(MERGED_COUNTS);
  });

  it('неизвестный исход: сервер записал, ответ потерялся — после перезапуска без дублей', async () => {
    await seedBoth();
    net.merge = async (chunk) => {
      await serverMerge(chunk);
      return offline();
    };
    choose('merge');
    expect(await run()).toBe('merge');

    // Перезапуск приложения: решение в памяти пропало, осталась отметка
    vi.resetModules();
    phone = await load();
    net.merge = serverMerge;
    expect(await run()).toBeNull();

    expect(await counts()).toEqual(MERGED_COUNTS);
    expect(phone.copies.listKeptCopies()).toEqual([expect.objectContaining({ rejected: false })]);
  });

  it('обрыв между пачками: повтор досылает остальное', async () => {
    const dates = Array.from({ length: 28 }, (_, i) => `2026-01-${String(i + 1).padStart(2, '0')}`);
    await seedGuest({ dates, sets: 12 });
    let sent = 0;
    net.merge = async (chunk) => (++sent === 2 ? offline() : serverMerge(chunk));
    choose('merge');
    expect(await run()).toBe('merge');
    const partial = (await counts()).workouts;
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(28);

    net.merge = serverMerge;
    expect(await run()).toBeNull();

    expect(await counts()).toMatchObject({ programs: 2, workouts: 28, sets: 28 * 12, weights: 1 });
  });

  it('два одинаковых запроса разом не плодят дублей', async () => {
    await seedBoth();
    net.merge = async (chunk) => {
      const [first] = await Promise.all([serverMerge(chunk), serverMerge(chunk)]);
      return first;
    };
    choose('merge');

    expect(await run()).toBeNull();
    expect(await counts()).toEqual(MERGED_COUNTS);
  });

  it('«Отменить» после обрыва оставляет записи телефона для «Я»', async () => {
    await seedGuest();
    net.merge = offline;
    choose('merge');
    await run();

    phone.transfer.cancelTransfer(userId);

    expect(phone.state.readTransferMark()).toBeUndefined();
    expect(phone.guest.hasGuestData()).toBe(true);
    expect((await open('guest')).select().from(phone.t.workouts).all()).toHaveLength(2);
  });
});

// ── Совпадения по дате ──────────────────────────────────────────────────────

describe('совпадающие даты и программы', () => {
  it('две тренировки за дату остаются обе, отметка дня — за аккаунтом', async () => {
    await seedGuest({ dates: ['2026-03-02'] });
    const own = await seedAccountWorkout('2026-03-02');
    await prisma.planDay.create({ data: { userId, date: day('2026-03-02'), status: 'DONE', workoutId: own.id } });
    choose('merge');
    await run();

    expect(await prisma.workout.count({ where: { userId, date: day('2026-03-02') } })).toBe(2);
    expect(await prisma.planDay.findMany({ where: { userId } })).toEqual([
      expect.objectContaining({ status: 'DONE', workoutId: own.id }),
    ]);
  });

  it('пропуск в аккаунте закрывается гостевой тренировкой', async () => {
    await seedGuest({ dates: ['2026-03-02'] });
    await prisma.planDay.create({ data: { userId, date: day('2026-03-02'), status: 'MISSED' } });
    choose('merge');
    await run();

    const planDay = await prisma.planDay.findFirstOrThrow({ where: { userId }, include: { workout: true } });
    expect(planDay.status).toBe('DONE');
    expect(planDay.workout).not.toBeNull();
  });

  it('одноимённые программы остаются обе; без активной в аккаунте берётся гостевая', async () => {
    await seedGuest();
    await prisma.sportProfile.update({ where: { userId }, data: { activeProgramId: null, nextComplexId: null } });
    choose('merge');
    await run();

    expect(await prisma.program.count({ where: { ownerId: userId, name: 'Программа' } })).toBe(2);
    const profile = await prisma.sportProfile.findUniqueOrThrow({ where: { userId }, include: { nextComplex: true } });
    expect(profile.activeProgramId).not.toBeNull();
    expect(profile.nextComplex?.name).toBe('К0');
  });

  it('идущие тренировки с обеих сторон: аккаунтская идёт дальше, гостевая закрыта с подходами', async () => {
    await seedGuest({ dates: ['2026-03-02'], status: 'IN_PROGRESS' });
    const own = await seedAccountWorkout('2026-03-02', 'IN_PROGRESS');
    choose('merge');
    await run();

    expect((await prisma.workout.findUniqueOrThrow({ where: { id: own.id } })).status).toBe('IN_PROGRESS');
    expect(await prisma.workout.findFirstOrThrow({ where: { userId, id: { not: own.id } } })).toMatchObject({
      status: 'AUTO_CLOSED',
    });
    expect(await prisma.workoutSet.count()).toBe(3);
  });
});

// ── Оставить одно ───────────────────────────────────────────────────────────

describe('оставить одно', () => {
  it('из аккаунта: гостевое убирается, сервер не трогается', async () => {
    await seedBoth();
    const before = await counts();

    phone.transfer.dropGuestData(userId);

    expect(await counts()).toEqual(before);
    expect(phone.guest.hasGuestData()).toBe(false);
    expect(requests).toBe(0);
  });

  it('с телефона: аккаунт стирается, записи переезжают, копия остаётся', async () => {
    await seedGuest();
    const reset = vi.fn(async () => {});
    choose('replace');

    expect(await run(reset)).toBeNull();

    expect(reset).toHaveBeenCalledTimes(1);
    expect((await open(userId)).select().from(phone.t.workouts).all()).toHaveLength(2);
    expect(phone.copies.listKeptCopies()).toHaveLength(1);
    expect(requests).toBe(0);
  });

  it('с телефона, стирание без ответа: записи целы, стирание только по «Повторить»', async () => {
    await seedGuest();
    const lost = vi.fn(offline);
    choose('replace');
    expect(await run(lost)).toBe('reset');
    expect(await run(lost)).toBe('reset');
    expect(lost).toHaveBeenCalledTimes(1);
    expect(phone.guest.hasGuestData()).toBe(true);

    expect(await run(async () => {}, true)).toBeNull();
    expect((await open(userId)).select().from(phone.t.workouts).all()).toHaveLength(2);
  });

  it('с телефона, сервер отказал: на телефоне ничего не меняется', async () => {
    await seedGuest();
    choose('replace');

    expect(await run(() => Promise.reject(Object.assign(new Error('нет'), { status: 400 })))).toBeNull();

    expect(phone.guest.hasGuestData()).toBe(true);
    expect((await open(userId)).select().from(phone.t.workouts).all()).toHaveLength(0);
  });
});

// ── Вакуум ──────────────────────────────────────────────────────────────────

const vacuumSession = () => ({
  clientId: randomUUID(),
  date: '2026-03-03',
  startedAt: at('2026-03-03'),
  level: 2,
  pose: 'STANDING' as const,
  targetHolds: 4,
  targetSeconds: 10,
  holds: [10, 9],
});

/** Гость, который только занимался вакуумом */
const seedVacuumGuest = async () => {
  phone.guest.enterGuest();
  phone.guest.leaveGuest();
  const db = await open('guest');
  (await import('@/shared/db/guest-profile')).seedGuestProfile(db);
  const session = vacuumSession();
  phone.vacuum.saveVacuumSession(db, session);
  return session;
};

describe('вакуум', () => {
  it('только занятия и непустой аккаунт: предлагается выбор, записи на месте', async () => {
    await seedVacuumGuest();

    expect(await run()).toBeNull();

    expect(phone.state.getTransferRequest(userId)).toEqual({ type: 'choose' });
    expect(phone.guest.hasGuestData()).toBe(true);
    expect((await open('guest')).select().from(phone.t.vacuumSessions).all()).toHaveLength(1);
  });

  it('объединить: занятие переезжает с позой, повтор после обрыва дублей не даёт', async () => {
    const session = await seedVacuumGuest();
    net.merge = async (chunk) => {
      await serverMerge(chunk);
      return offline();
    };
    choose('merge');
    expect(await run()).toBe('merge');

    net.merge = serverMerge;
    expect(await run()).toBeNull();

    expect(await prisma.vacuumSession.findMany({ where: { userId } })).toMatchObject([
      { clientId: session.clientId, pose: 'STANDING', level: 2, holds: [10, 9] },
    ]);
    expect(phone.copies.listKeptCopies()).toEqual([expect.objectContaining({ rejected: false })]);
  });

  it('пустой аккаунт: занятие и его операция переезжают в базу аккаунта', async () => {
    await seedVacuumGuest();
    net.summary = { empty: true, name: 'Аккаунт' };

    expect(await run()).toBeNull();

    const db = await open(userId);
    expect(db.select().from(phone.t.vacuumSessions).all()).toMatchObject([{ pose: 'STANDING', holds: [10, 9] }]);
    expect(phone.outbox.pendingCount(db)).toBe(1);
  });

  it('слияние с потерянным ответом → отмена → «с телефона»: занятие переживает стирание аккаунта', async () => {
    const session = await seedVacuumGuest();
    net.merge = async (chunk) => {
      await serverMerge(chunk);
      return offline();
    };
    choose('merge');
    expect(await run()).toBe('merge');
    phone.transfer.cancelTransfer(userId);

    // Стирание пишет надгробия с теми же clientId, что лежат в очереди гостя
    net.merge = serverMerge;
    choose('replace');
    const profiles = new ProfileService(prisma, { deleteByRelativePath() {} } as never);
    expect(await run(() => profiles.resetSportData(userId))).toBeNull();
    expect(await prisma.vacuumSession.count()).toBe(0);

    const push = new SyncPushService(prisma);
    new VacuumSyncService(prisma, push, new VacuumService(prisma)).onModuleInit();
    const db = await open(userId);
    const sent = phone.push.nextBatch(db);
    const results = await push.push(userId, JSON.parse(JSON.stringify(sent)));
    phone.push.applyPush(db, sent, results);

    expect(results.map((r) => r.status)).toEqual(['applied']);
    const rows = await prisma.vacuumSession.findMany({ where: { userId } });
    expect(rows).toMatchObject([{ clientId: session.clientId, pose: 'STANDING', holds: [10, 9] }]);
    expect(db.select().from(phone.t.vacuumSessions).all()).toMatchObject([{ id: rows[0]!.id, holds: [10, 9] }]);
  });
});

// ── Защита сервера ──────────────────────────────────────────────────────────

describe('чужое и непринятое', () => {
  it('чужая личная программа не становится источником копии', async () => {
    const stranger = (await createAthlete(prisma)).userId;
    const foreign = await prisma.program.findFirstOrThrow({ where: { ownerId: stranger } });
    await seedGuest({ dates: [] });
    (await open('guest')).update(phone.t.programs).set({ sourceProgramId: foreign.id }).run();
    choose('merge');
    await run();

    const created = await prisma.program.findFirstOrThrow({ where: { ownerId: userId, name: 'Программа' } });
    expect(created.sourceProgramId).toBeNull();
  });

  it('повтор после потерянного ответа помнит об отброшенном упражнении', async () => {
    await seedGuest({ dates: ['2026-03-02'] });
    (await open('guest')).update(phone.t.workoutExercises).set({ exerciseId: 999_999 }).run();
    net.merge = async (chunk) => {
      await serverMerge(chunk);
      return offline();
    };
    choose('merge');
    expect(await run()).toBe('merge');

    net.merge = serverMerge;
    expect(await run()).toBeNull();

    expect(phone.copies.listKeptCopies()[0]).toMatchObject({ rejected: true });
  });

  it('записи уже легли в другой аккаунт — копия на телефоне остаётся', async () => {
    await seedGuest();
    const first = userId;
    net.merge = async (chunk) => {
      await serverMerge(chunk);
      return offline();
    };
    choose('merge');
    await run();
    phone.transfer.cancelTransfer(first);

    userId = (await createAthlete(prisma)).userId;
    net.merge = serverMerge;
    choose('merge');
    expect(await run()).toBeNull();

    expect(await prisma.workout.count({ where: { userId } })).toBe(0);
    expect(phone.copies.listKeptCopies()[0]).toMatchObject({ userId, rejected: true });
  });
});
