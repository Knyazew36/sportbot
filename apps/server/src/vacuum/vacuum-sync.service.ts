import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { parsePayload } from '@/sync/sync-payload';
import { SyncPushService } from '@/sync/sync-push.service';
import { SyncOpContext, SyncOpOutcome } from '@/sync/sync-op.types';

import { SyncVacuumSaveDto } from './dto/sync/sync-vacuum-save.dto';
import { VacuumService } from './vacuum.service';

const GONE: SyncOpOutcome = {
  status: 'skipped',
  reason: 'Занятие уже удалено',
};

/** Занятия вакуумом с телефона: повтор операции и уже удалённое занятие — не ошибка. */
@Injectable()
export class VacuumSyncService implements OnModuleInit {
  private readonly logger = new Logger(`🫁 ${VacuumSyncService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly push: SyncPushService,
    private readonly vacuum: VacuumService,
  ) {}

  public onModuleInit() {
    this.push.register('vacuum.save', (ctx) => this.save(ctx));
    this.push.register('vacuum.delete', (ctx) => this.remove(ctx));
    this.logger.log('Операции занятий вакуумом подключены к синку: 2');
  }

  private async save({ userId, op }: SyncOpContext): Promise<SyncOpOutcome> {
    const { fromGuest, ...dto } = await parsePayload(
      SyncVacuumSaveDto,
      op.payload,
    );
    // Удалённое в вебе не должно вернуться отправкой с телефона, который был без сети. Записи гостя —
    // другое дело: след мог остаться от стирания аккаунта перед их переносом
    if (!fromGuest && (await this.isDeleted(userId, op.clientId))) {
      this.logger.log(
        `Занятие уже удалено, сохранение пропущено: userId=${userId}, clientId=${op.clientId}`,
      );
      return GONE;
    }
    const session = await this.vacuum.create(userId, {
      ...dto,
      clientId: op.clientId,
    });
    return { status: 'applied', ids: { [op.clientId]: session.id } };
  }

  private async remove({ userId, op }: SyncOpContext): Promise<SyncOpOutcome> {
    const { count } = await this.prisma.vacuumSession.deleteMany({
      where: { clientId: op.clientId, userId },
    });
    if (!count) return GONE;
    this.logger.log(
      `Занятие удалено с телефона: userId=${userId}, clientId=${op.clientId}`,
    );
    return { status: 'applied' };
  }

  /** След удаления есть, а записи нет: вернувшееся переносом гостя занятие дальше дописывается как обычно */
  private async isDeleted(userId: number, clientId: string): Promise<boolean> {
    const where = { userId, clientId };
    const trace = await this.prisma.syncTombstone.findFirst({
      where: { ...where, entity: 'VacuumSession' },
      select: { id: true },
    });
    return !!trace && !(await this.prisma.vacuumSession.count({ where }));
  }
}
