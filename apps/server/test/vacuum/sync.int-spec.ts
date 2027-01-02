import { randomUUID } from 'node:crypto';
import { ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'prisma/prisma.service';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { AvatarService } from '@/avatar/avatar.service';
import { PlanDayService } from '@/plan/plan-day.service';
import { SyncMergeDto } from '@/sync/dto/merge/sync-merge.dto';
import { SyncOpDto } from '@/sync/dto/sync-push.dto';
import { SyncMergeService } from '@/sync/sync-merge.service';
import { SyncPullService } from '@/sync/sync-pull.service';
import { SyncPushService } from '@/sync/sync-push.service';
import { VacuumSyncService } from '@/vacuum/vacuum-sync.service';
import { VacuumService } from '@/vacuum/vacuum.service';

import { createAthlete } from '../support/fixtures';
import { resetDatabase } from '../support/harness';

const ID = '11111111-1111-4111-8111-111111111111';
const OTHER_ID = '22222222-2222-4222-8222-222222222222';

const session = (holds: number[]) => ({
  date: '2027-01-02',
  startedAt: '2027-01-02T06:00:00.000Z',
  level: 2,
  pose: 'STANDING',
  targetHolds: 4,
  targetSeconds: 10,
  holds,
});

const saveOp = (holds: number[], clientId = ID): SyncOpDto => ({
  opId: randomUUID(),
  type: 'vacuum.save',
  clientId,
  payload: session(holds),
  at: '2027-01-02T06:05:00.000Z',
});

const deleteOp = (clientId = ID): SyncOpDto => ({
  opId: randomUUID(),
  type: 'vacuum.delete',
  clientId,
  payload: {},
  at: '2027-01-02T07:00:00.000Z',
});

describe('Синк занятий вакуумом', () => {
  let module: TestingModule;
  let prisma: PrismaService;
  let push: SyncPushService;
  let pull: SyncPullService;
  let merge: SyncMergeService;
  let userId: number;
  let strangerId: number;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      providers: [
        PrismaService,
        VacuumService,
        VacuumSyncService,
        SyncPushService,
        SyncPullService,
        SyncMergeService,
        PlanDayService,
        { provide: AvatarService, useValue: { url: () => null } },
      ],
    }).compile();
    module.useLogger(false);
    // Обработчики операций подключаются при старте модуля
    await module.init();
    prisma = module.get(PrismaService);
    push = module.get(SyncPushService);
    pull = module.get(SyncPullService);
    merge = module.get(SyncMergeService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    ({ userId } = await createAthlete(prisma));
    ({ userId: strangerId } = await createAthlete(prisma));
  });

  afterAll(async () => {
    await module.close();
    await prisma.$disconnect();
  });

  const apply = async (op: SyncOpDto, user = userId) =>
    (await push.push(user, [op]))[0]!;
  const stored = () => prisma.vacuumSession.findMany();

  describe('push', () => {
    it('сохранение создаёт занятие с позой и отдаёт серверный id', async () => {
      const result = await apply(saveOp([10, 9]));

      const [row] = await stored();
      expect(row).toMatchObject({
        userId,
        clientId: ID,
        pose: 'STANDING',
        level: 2,
        holds: [10, 9],
      });
      expect(result).toMatchObject({
        status: 'applied',
        ids: { [ID]: row!.id },
      });
    });

    it('повтор той же операции и новая с тем же занятием не плодят записей', async () => {
      const op = saveOp([10]);
      const first = await apply(op);

      expect(await apply(op)).toEqual(first);
      expect((await apply(saveOp([10, 8]))).ids).toEqual(first.ids);
      expect(await stored()).toMatchObject([{ holds: [10, 8] }]);
    });

    it('более короткий список не затирает длинный', async () => {
      await apply(saveOp([10, 10, 10]));

      expect((await apply(saveOp([5]))).status).toBe('applied');
      expect(await stored()).toMatchObject([{ holds: [10, 10, 10] }]);
    });

    it('неверные поля — отказ, записи нет', async () => {
      const op = saveOp([]);

      expect((await apply(op)).status).toBe('rejected');
      expect(await stored()).toHaveLength(0);
    });

    it('чужое занятие не меняется и не удаляется', async () => {
      await apply(saveOp([10]), strangerId);

      expect((await apply(saveOp([10, 10]))).status).toBe('rejected');
      expect((await apply(deleteOp())).status).toBe('skipped');
      expect(await stored()).toMatchObject([
        { userId: strangerId, holds: [10] },
      ]);
    });

    it('удаление и его повтор не ошибка', async () => {
      await apply(saveOp([10]));
      await apply(saveOp([10], OTHER_ID));

      expect((await apply(deleteOp())).status).toBe('applied');
      expect((await apply(deleteOp())).status).toBe('skipped');
      expect(await stored()).toMatchObject([{ clientId: OTHER_ID }]);
    });

    it('удалённое занятие не воскресает отложенным сохранением', async () => {
      await apply(saveOp([10]));
      await apply(deleteOp());

      expect(await apply(saveOp([10, 10]))).toMatchObject({
        status: 'skipped',
        ids: null,
      });
      expect(await stored()).toHaveLength(0);
    });

    it('запись гостя переживает след стирания и дальше дописывается как обычно', async () => {
      await apply(saveOp([10]));
      await apply(deleteOp());
      const moved = saveOp([10]);
      moved.payload.fromGuest = true;

      expect((await apply(moved)).status).toBe('applied');
      // Старый след удаления остался, но занятие живое
      expect((await apply(saveOp([10, 10]))).status).toBe('applied');
      expect(await stored()).toMatchObject([{ holds: [10, 10] }]);
    });
  });

  describe('pull', () => {
    it('полный снимок — свои занятия с позой', async () => {
      await apply(saveOp([10, 9]));
      await apply(saveOp([10], OTHER_ID), strangerId);

      const res = await pull.pull(userId);

      expect(res.vacuumSessions).toEqual([
        {
          ...session([10, 9]),
          id: expect.any(Number),
          clientId: ID,
          updatedAt: expect.any(String),
        },
      ]);
    });

    it('с курсором — только изменённые', async () => {
      await apply(saveOp([10]));
      await apply(saveOp([10], OTHER_ID));
      await prisma.vacuumSession.updateMany({
        data: { updatedAt: new Date('2020-01-01') },
      });
      const since = new Date(Date.now() - 1000).toISOString();
      // Дописанный подход идёт сырым запросом: updatedAt он обязан двигать сам
      await apply(saveOp([10, 10]));

      const res = await pull.pull(userId, since);

      expect(res.full).toBe(false);
      expect(res.vacuumSessions.map((s) => s.clientId)).toEqual([ID]);
    });

    it('удаление приходит надгробием, чужому — нет', async () => {
      const since = new Date(Date.now() - 1000).toISOString();
      await apply(saveOp([10]));
      await apply(deleteOp());

      expect((await pull.pull(userId, since)).deleted).toEqual([
        { entity: 'VacuumSession', clientId: ID },
      ]);
      expect((await pull.pull(strangerId, since)).deleted).toEqual([]);
    });
  });

  describe('слияние гостя', () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    });
    const body = (extra: Record<string, unknown>) => ({
      programs: [],
      workouts: [],
      bodyWeights: [],
      pauses: [],
      limitations: [],
      stretchExclusions: [],
      stretchSessions: [],
      ...extra,
    });
    const parse = (value: unknown) =>
      pipe.transform(value, {
        type: 'body',
        metatype: SyncMergeDto,
      }) as Promise<SyncMergeDto>;
    const mergeBody = async (extra: Record<string, unknown>) =>
      merge.merge(userId, await parse(body(extra)));

    it('повтор не плодит дублей; без позы — по уровню', async () => {
      const rows = {
        vacuumSessions: [
          { ...session([10]), clientId: ID },
          { ...session([10]), clientId: OTHER_ID, level: 3, pose: undefined },
        ],
      };

      expect(await mergeBody(rows)).toBe(0);
      expect(await mergeBody(rows)).toBe(0);

      expect(
        await prisma.vacuumSession.findMany({ orderBy: { level: 'asc' } }),
      ).toMatchObject([
        { userId, clientId: ID, pose: 'STANDING', holds: [10] },
        { userId, clientId: OTHER_ID, pose: 'ALL_FOURS' },
      ]);
    });

    it('сборка без вакуума шлёт слияние без поля', async () => {
      expect(await mergeBody({})).toBe(0);
      expect(await stored()).toHaveLength(0);
    });

    it('чужой clientId не меняется и считается непринятым', async () => {
      await apply(saveOp([10]), strangerId);

      expect(
        await mergeBody({
          vacuumSessions: [{ ...session([20, 20]), clientId: ID }],
        }),
      ).toBe(1);
      expect(await stored()).toMatchObject([
        { userId: strangerId, holds: [10] },
      ]);
    });

    it('проверки — те же, что при записи занятия', async () => {
      await expect(
        parse(
          body({ vacuumSessions: [{ ...session([]), clientId: 'не uuid' }] }),
        ),
      ).rejects.toThrow();
    });
  });
});
