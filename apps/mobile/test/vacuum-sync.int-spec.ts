import { randomUUID } from 'node:crypto';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from 'prisma/prisma.service';

import { resetDatabase } from '../../server/test/support/harness';
import { createAthlete } from '../../server/test/support/fixtures';
import { SyncPullService } from '../../server/src/sync/sync-pull.service';
import { SyncPushService } from '../../server/src/sync/sync-push.service';
import { VacuumSyncService } from '../../server/src/vacuum/vacuum-sync.service';
import { VacuumService } from '../../server/src/vacuum/vacuum.service';

import { newPhone } from './support/expo-sqlite';

vi.mock('@sportbot/api/entities/workout', () => ({ newClientId: () => randomUUID() }));
vi.mock('@/shared/lib/storage', () => ({ storage: { getString: () => undefined, set: () => {}, remove: () => {} } }));

// ── Сервер ──────────────────────────────────────────────────────────────────

let prisma: PrismaService;
let push: SyncPushService;
let pull: SyncPullService;
let userId = 0;

beforeAll(() => {
  prisma = new PrismaService();
  push = new SyncPushService(prisma);
  new VacuumSyncService(prisma, push, new VacuumService(prisma)).onModuleInit();
  pull = new SyncPullService(prisma, { url: () => null } as never);
});
afterAll(() => prisma.$disconnect());

// ── Телефон ─────────────────────────────────────────────────────────────────

const load = async () => ({
  client: await import('@/shared/db/client'),
  meta: await import('@/shared/db/meta'),
  write: await import('@/shared/local/entities/vacuum/write-vacuum'),
  read: await import('@/shared/local/entities/vacuum/read-vacuum'),
  pull: await import('@/shared/sync/apply-pull'),
  push: await import('@/shared/sync/apply-push'),
  outbox: await import('@/shared/sync/outbox'),
  migrations: (await import('@/shared/db/migrations/migrations')).default,
  t: await import('@/shared/db/schema'),
});
let phone: Awaited<ReturnType<typeof load>>;
let db: ReturnType<Awaited<ReturnType<typeof load>>['client']['openLocalDb']>;

beforeEach(async () => {
  await resetDatabase(prisma);
  newPhone();
  vi.resetModules();
  phone = await load();
  userId = (await createAthlete(prisma)).userId;
  db = phone.client.openLocalDb(userId);
  await migrate(db, phone.migrations);
});

const ID = '11111111-1111-4111-8111-111111111111';

const session = (holds: number[], clientId = ID) => ({
  clientId,
  date: '2027-01-02',
  startedAt: '2027-01-02T06:00:00.000Z',
  level: 2,
  pose: 'STANDING' as const,
  targetHolds: 4,
  targetSeconds: 10,
  holds,
});

const local = () => phone.read.readVacuumSessions(db);
const queue = () => phone.push.nextBatch(db);

/** То, что делает SyncRunner: очередь на сервер, ответ — в базу */
const send = async () => {
  const sent = queue();
  const results = await push.push(userId, JSON.parse(JSON.stringify(sent)));
  phone.push.applyPush(db, sent, results);
  return results;
};

const receive = async () => {
  const res = await pull.pull(userId, phone.meta.readMeta(db, phone.meta.META_KEYS.cursor));
  phone.pull.applyPull(db, JSON.parse(JSON.stringify(res)), new Date().toISOString());
  return res;
};

/** Занятие, записанное не с этого телефона */
const fromWeb = (holds: number[], clientId = ID) => new VacuumService(prisma).create(userId, session(holds, clientId));

// ── Записи на телефоне ──────────────────────────────────────────────────────

describe('запись без сети', () => {
  it('подходы дописываются в ту же строку, в очереди — занятие целиком', () => {
    phone.write.saveVacuumSession(db, session([10]));
    phone.write.saveVacuumSession(db, { ...session([10, 9]), level: 5, pose: 'LYING' as never, targetHolds: 1 });

    expect(local()).toEqual([{ ...session([10, 9]), id: null }]);
    expect(queue().map((op) => [op.type, op.clientId, op.payload.holds])).toEqual([
      ['vacuum.save', ID, [10]],
      ['vacuum.save', ID, [10, 9]],
    ]);
    expect(queue()[1]!.payload).toMatchObject({ level: 2, pose: 'STANDING', targetHolds: 4 });
  });

  it('список не длиннее сохранённого ничего не делает', () => {
    phone.write.saveVacuumSession(db, session([10, 10]));
    phone.write.saveVacuumSession(db, session([5]));
    phone.write.saveVacuumSession(db, session([5, 5]));

    expect(local()[0]!.holds).toEqual([10, 10]);
    expect(queue()).toHaveLength(1);
  });

  it('свежие занятия первыми', () => {
    const later = randomUUID();
    phone.write.saveVacuumSession(db, session([10]));
    phone.write.saveVacuumSession(db, { ...session([10], later), startedAt: '2027-01-03T06:00:00.000Z' });

    expect(local().map((s) => s.clientId)).toEqual([later, ID]);
  });

  it('удаление убирает строку и ставит операцию', () => {
    phone.write.saveVacuumSession(db, session([10]));
    phone.write.deleteVacuumSession(db, ID);

    expect(local()).toEqual([]);
    expect(queue().map((op) => op.type)).toEqual(['vacuum.save', 'vacuum.delete']);
  });
});

// ── Обмен с сервером ────────────────────────────────────────────────────────

describe('синк', () => {
  it('занятие без сети приезжает на сервер одним, с позой; повтор пачки дублей не даёт', async () => {
    phone.write.saveVacuumSession(db, session([10]));
    phone.write.saveVacuumSession(db, session([10, 9]));
    const sent = queue();

    await send();
    await push.push(userId, JSON.parse(JSON.stringify(sent)));

    const rows = await prisma.vacuumSession.findMany({ where: { userId } });
    expect(rows).toMatchObject([{ clientId: ID, pose: 'STANDING', level: 2, holds: [10, 9] }]);
    expect(local()[0]!.id).toBe(rows[0]!.id);
    expect(queue()).toEqual([]);
  });

  it('удаление без сети доезжает, повтор не ошибка', async () => {
    phone.write.saveVacuumSession(db, session([10]));
    await send();
    phone.write.deleteVacuumSession(db, ID);
    const sent = queue();

    expect((await send()).map((r) => r.status)).toEqual(['applied']);
    const again = await push.push(userId, JSON.parse(JSON.stringify(sent)));

    expect(again.map((r) => r.status)).toEqual(['applied']);
    expect(await prisma.vacuumSession.count()).toBe(0);
    await receive();
    expect(local()).toEqual([]);
  });

  it('занятие из веба появляется на телефоне с той же позой', async () => {
    const web = await fromWeb([10]);

    await receive();

    expect(local()).toEqual([{ ...session([10]), id: web.id }]);
  });

  it('полный снимок не трогает неотправленное занятие', async () => {
    const mine = randomUUID();
    await fromWeb([10]);
    phone.write.saveVacuumSession(db, session([10, 10], mine));

    expect((await receive()).full).toBe(true);

    expect(local().map((s) => [s.clientId, s.holds]).sort()).toEqual(
      [
        [ID, [10]],
        [mine, [10, 10]],
      ].sort(),
    );
  });

  it('pull не перетирает неотправленные подходы', async () => {
    await fromWeb([10]);
    await receive();
    phone.write.saveVacuumSession(db, session([10, 10]));

    await receive();

    expect(local()[0]!.holds).toEqual([10, 10]);
  });

  it('удалённое в вебе исчезает по надгробию', async () => {
    const web = await fromWeb([10]);
    await receive();
    await new VacuumService(prisma).remove(userId, web.id);

    expect((await receive()).full).toBe(false);

    expect(local()).toEqual([]);
  });

  it('удалённое в вебе не воскресает: сервер пропускает сохранение, телефон убирает копию', async () => {
    phone.write.saveVacuumSession(db, session([10]));
    await send();
    await new VacuumService(prisma).remove(userId, local()[0]!.id!);
    phone.write.saveVacuumSession(db, session([10, 10]));

    expect((await send()).map((r) => r.status)).toEqual(['skipped']);

    expect(local()).toEqual([]);
    expect(await prisma.vacuumSession.count()).toBe(0);
    expect(phone.push.readIssues(db)).toEqual([]);
  });
});

// ── Обновление приложения ───────────────────────────────────────────────────

describe('миграция со старой версии', () => {
  it('курсор сброшен, очередь цела, таблица заведена', async () => {
    const old = phone.client.openLocalDb(userId + 1);
    const { journal, migrations } = phone.migrations;
    const before = journal.entries.filter((e) => e.idx <= 22);
    await migrate(old, { journal: { ...journal, entries: before }, migrations });
    phone.meta.writeMeta(old, phone.meta.META_KEYS.cursor, '2027-01-01T00:00:00.000Z');
    phone.meta.writeMeta(old, phone.meta.META_KEYS.localSeq, '-3');
    old.transaction((tx) =>
      phone.outbox.enqueue(tx, { type: 'profile.update', entity: 'SportProfile', clientId: ID, payload: {} }),
    );

    await migrate(old, phone.migrations);

    expect(phone.meta.readMeta(old, phone.meta.META_KEYS.cursor)).toBeUndefined();
    expect(phone.meta.readMeta(old, phone.meta.META_KEYS.localSeq)).toBe('-3');
    expect(phone.outbox.pendingCount(old)).toBe(1);
    expect(phone.read.readVacuumSessions(old)).toEqual([]);
  });
});
