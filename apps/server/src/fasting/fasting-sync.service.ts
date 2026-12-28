import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { freshFields } from '@/sync/field-stamps';
import { parsePayload } from '@/sync/sync-payload';
import { SyncPushService } from '@/sync/sync-push.service';
import { SyncOpContext, SyncOpOutcome } from '@/sync/sync-op.types';

import { SyncFastStartDto } from './dto/sync/sync-fast-start.dto';
import { SyncFastUpdateDto } from './dto/sync/sync-fast-update.dto';
import { UpdateFastingSettingsDto } from './dto/update-fasting-settings.dto';
import { FastingService, SETTINGS_COLUMNS } from './fasting.service';

const GONE: SyncOpOutcome = {
  status: 'skipped',
  reason: 'Записи о голодании уже нет',
};

/** Голодание с телефона (офлайн-синк): те же правила, что у кнопок приложения. */
@Injectable()
export class FastingSyncService implements OnModuleInit {
  private readonly logger = new Logger(`🍽 ${FastingSyncService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly push: SyncPushService,
    private readonly fasting: FastingService,
  ) {}

  public onModuleInit() {
    this.push.register('fasting.settings', (ctx) => this.settings(ctx));
    this.push.register('fast.start', (ctx) => this.start(ctx));
    this.push.register('fast.update', (ctx) => this.update(ctx));
    this.push.register('fast.delete', (ctx) => this.remove(ctx));
    this.logger.log('Операции голодания подключены к синку: 4');
  }

  /** Поле меняется, только если его не правили позже времени операции — как у профиля. */
  private async settings({
    userId,
    op,
    at,
  }: SyncOpContext): Promise<SyncOpOutcome> {
    const dto = await parsePayload(UpdateFastingSettingsDto, op.payload);
    const row = await this.prisma.sportProfile.findUnique({
      where: { userId },
      select: { fieldUpdatedAt: true },
    });
    // Отметки свежести лежат по колонкам профиля, а правка приходит полями API
    const fresh = freshFields(
      this.fasting.toColumns(dto),
      row?.fieldUpdatedAt ?? {},
      at,
    );
    const fields = Object.fromEntries(
      Object.entries(dto).filter(
        ([field]) =>
          SETTINGS_COLUMNS[field as keyof UpdateFastingSettingsDto] in fresh,
      ),
    ) as UpdateFastingSettingsDto;
    if (!Object.keys(fields).length)
      return {
        status: 'skipped',
        reason: 'Изменено позже на другом устройстве',
      };
    await this.fasting.updateSettings(userId, fields, at);
    return { status: 'applied' };
  }

  private async start({ userId, op }: SyncOpContext): Promise<SyncOpOutcome> {
    const dto = await parsePayload(SyncFastStartDto, op.payload);
    const row = await this.fasting.createFromClient(userId, op.clientId, dto);
    return { status: 'applied', ids: row ? { [op.clientId]: row.id } : {} };
  }

  /** «Поел», правка начала и конца — одна операция: телефон шлёт итоговые значения. */
  private async update({ userId, op }: SyncOpContext): Promise<SyncOpOutcome> {
    const dto = await parsePayload(SyncFastUpdateDto, op.payload);
    return this.orGone(() => this.fasting.update(userId, op.clientId, dto, true));
  }

  private async remove({ userId, op }: SyncOpContext): Promise<SyncOpOutcome> {
    return (await this.fasting.remove(userId, op.clientId))
      ? { status: 'applied' }
      : GONE;
  }

  /** Запись удалили с другого устройства — это не отказ, а устаревшая правка. */
  private async orGone(run: () => Promise<unknown>): Promise<SyncOpOutcome> {
    try {
      await run();
      return { status: 'applied' };
    } catch (error) {
      if (error instanceof NotFoundException) return GONE;
      throw error;
    }
  }
}
