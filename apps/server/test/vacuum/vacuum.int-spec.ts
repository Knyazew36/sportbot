import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'prisma/prisma.service';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { LinkMergeService } from '@/link/link-merge.service';
import { PlanDayService } from '@/plan/plan-day.service';
import { ProfileService } from '@/profile/profile.service';
import { UploadService } from '@/upload/upload.service';
import { VacuumService } from '@/vacuum/vacuum.service';

import { createAthlete } from '../support/fixtures';
import { resetDatabase } from '../support/harness';

const ID = '11111111-1111-4111-8111-111111111111';
const OTHER_ID = '22222222-2222-4222-8222-222222222222';

const payload = (holds: number[], clientId = ID) => ({
  clientId,
  date: '2027-01-02',
  startedAt: '2027-01-02T06:00:00.000Z',
  level: 2,
  targetHolds: 4,
  targetSeconds: 10,
  holds,
});

describe('Занятия вакуумом', () => {
  let module: TestingModule;
  let prisma: PrismaService;
  let vacuum: VacuumService;
  let merge: LinkMergeService;
  let profiles: ProfileService;
  let userId: number;
  let strangerId: number;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      providers: [
        PrismaService,
        VacuumService,
        LinkMergeService,
        PlanDayService,
        ProfileService,
        { provide: UploadService, useValue: { deleteByRelativePath() {} } },
      ],
    }).compile();
    module.useLogger(false);
    prisma = module.get(PrismaService);
    vacuum = module.get(VacuumService);
    merge = module.get(LinkMergeService);
    profiles = module.get(ProfileService);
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

  it('повтор дописывает подходы в ту же запись', async () => {
    const first = await vacuum.create(userId, payload([10]));
    const second = await vacuum.create(userId, payload([10, 9]));

    expect(second).toEqual({ ...first, holds: [10, 9] });
    expect(await prisma.vacuumSession.count()).toBe(1);
  });

  it('более короткий список не затирает длинный', async () => {
    await vacuum.create(userId, payload([10, 10, 10]));
    const again = await vacuum.create(userId, payload([5]));

    expect(again.holds).toEqual([10, 10, 10]);
  });

  it('параллельные отправки дают одну запись с длинным списком', async () => {
    await Promise.all(
      [[10], [10, 10], [10, 10, 10]].map((holds) =>
        vacuum.create(userId, payload(holds)),
      ),
    );

    const rows = await prisma.vacuumSession.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0].holds).toEqual([10, 10, 10]);
  });

  it('чужое занятие не прочитать, не изменить и не удалить', async () => {
    const own = await vacuum.create(userId, payload([10]));

    await expect(vacuum.create(strangerId, payload([1, 1]))).rejects.toThrow(
      ConflictException,
    );
    await expect(vacuum.one(strangerId, own.id)).rejects.toThrow(
      NotFoundException,
    );
    await expect(
      vacuum.update(strangerId, own.id, { holds: [1] }),
    ).rejects.toThrow(NotFoundException);
    await expect(vacuum.remove(strangerId, own.id)).rejects.toThrow(
      NotFoundException,
    );
    expect(await vacuum.one(userId, own.id)).toEqual(own);
  });

  it('список — только свои занятия, новые сверху, страницами', async () => {
    const at = (day: number) => ({
      date: `2027-01-0${day}`,
      startedAt: `2027-01-0${day}T06:00:00.000Z`,
    });
    // Создаём не по порядку времени: сортировка должна идти по startedAt, а не по записи
    for (const day of [2, 3, 1]) {
      await vacuum.create(userId, {
        ...payload([10], `11111111-1111-4111-8111-11111111111${day}`),
        ...at(day),
      });
    }
    await vacuum.create(strangerId, payload([10], OTHER_ID));

    const first = await vacuum.list(userId, { page: 1, limit: 2 });
    const second = await vacuum.list(userId, { page: 2, limit: 2 });

    expect(first.items.map((s) => s.date)).toEqual([
      '2027-01-03',
      '2027-01-02',
    ]);
    expect(second.items.map((s) => s.date)).toEqual(['2027-01-01']);
    expect(first.meta).toMatchObject({
      total: 3,
      page: 1,
      limit: 2,
      totalPages: 2,
      hasNextPage: true,
      hasPrevPage: false,
    });
    expect(second.meta).toMatchObject({
      hasNextPage: false,
      hasPrevPage: true,
    });
  });

  it('правка и удаление своего занятия', async () => {
    const { id } = await vacuum.create(userId, payload([10]));

    const updated = await vacuum.update(userId, id, { date: '2027-01-01' });
    expect(updated).toMatchObject({ date: '2027-01-01', holds: [10] });

    await vacuum.remove(userId, id);
    await expect(vacuum.one(userId, id)).rejects.toThrow(NotFoundException);
    // Надгробие для будущего офлайн-синка
    expect(
      await prisma.syncTombstone.findMany({
        where: { userId, entity: 'VacuumSession' },
      }),
    ).toHaveLength(1);
  });

  it('объединение аккаунтов переносит все занятия', async () => {
    await vacuum.create(userId, payload([10]));
    await vacuum.create(strangerId, payload([10], OTHER_ID));

    await prisma.$transaction((tx) => merge.absorb(tx, userId, strangerId));

    const { meta } = await vacuum.list(userId, {});
    expect(meta.total).toBe(2);
  });

  it('удаление и сброс данных стирают занятия', async () => {
    await vacuum.create(userId, payload([10]));
    await vacuum.create(strangerId, payload([10], OTHER_ID));

    await profiles.resetSportData(userId);
    expect(await prisma.vacuumSession.count({ where: { userId } })).toBe(0);

    await profiles.deleteAccount(strangerId);
    expect(await prisma.vacuumSession.count()).toBe(0);
  });
});
