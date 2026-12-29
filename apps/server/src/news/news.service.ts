import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { PrismaService } from 'prisma/prisma.service';
import * as path from 'path';

import { appBtn, BotSender, btn, linkBtn, msg } from '@/bot';
import { News } from '@/generated/prisma/client';
import {
  MessengerButton,
  MessengerMessage,
  MessengerRegistry,
} from '@/messengers';
import { stampFields } from '@/sync/field-stamps';
import { UploadService } from '@/upload/upload.service';

import { CreateNewsDto } from './dto/create-news.dto';
import { NEWS_BATCH, NEWS_OFF_PAYLOAD, NEWS_SCREENS } from './news.constants';

const HISTORY_LIMIT = 20;

type NewsContent = Pick<
  News,
  'text' | 'screen' | 'screenText' | 'linkText' | 'linkUrl'
>;

/**
 * Новости приложения: получателей фиксируем строками NewsDelivery при отправке, дальше тик
 * досылает их порциями — рестарт сервера не теряет рассылку и не повторяет уже отправленное.
 * Мессенджер выбирает BotSender: тот, что человек указал в настройках.
 */
@Injectable()
export class NewsService {
  private readonly logger = new Logger(`📣 ${NewsService.name}`);
  private running = false;
  /** Идёт создание рассылки: сервер один, второй запрос отсекаем здесь. */
  private creating = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sender: BotSender,
    private readonly registry: MessengerRegistry,
    private readonly uploads: UploadService,
  ) {}

  public async audience() {
    const [ids, unsubscribed] = await Promise.all([
      this.recipientIds(),
      this.prisma.sportProfile.count({ where: { newsEnabled: false } }),
    ]);
    return { total: ids.length, unsubscribed };
  }

  public async list() {
    const news = await this.prisma.news.findMany({
      orderBy: { id: 'desc' },
      take: HISTORY_LIMIT,
    });
    const counts = await this.prisma.newsDelivery.groupBy({
      by: ['newsId', 'status'],
      where: { newsId: { in: news.map((n) => n.id) } },
      _count: { _all: true },
    });
    return news.map((item) => {
      const own = counts.filter((c) => c.newsId === item.id);
      const of = (status: string) =>
        own.find((c) => c.status === status)?._count._all ?? 0;
      return {
        id: item.id,
        text: item.text,
        createdAt: item.createdAt,
        finishedAt: item.finishedAt,
        total: own.reduce((sum, c) => sum + c._count._all, 0),
        sent: of('SENT'),
        failed: of('FAILED'),
      };
    });
  }

  /** Проба: только самому администратору, в историю не попадает. */
  public async test(
    userId: number,
    dto: CreateNewsDto,
    image?: Express.Multer.File,
  ) {
    if (image) this.uploads.verifyImageSignatureOrThrow(image);
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    const delivered = await this.sender.send(
      user,
      this.message(this.content(dto), image?.path),
    );
    // Проба никуда не записывается — файл больше не нужен
    if (image) this.uploads.discardTmpFile(image.path);
    if (!delivered)
      throw new ConflictException(
        'Боту некуда тебе написать: открой чат с ботом и нажми /start',
      );
  }

  public async create(dto: CreateNewsDto, image?: Express.Multer.File) {
    if (image) this.uploads.verifyImageSignatureOrThrow(image);
    if (this.creating) throw new ConflictException('Рассылка уже создаётся');
    this.creating = true;
    try {
      await this.start(dto, image);
    } finally {
      this.creating = false;
    }
  }

  private async start(dto: CreateNewsDto, image?: Express.Multer.File) {
    // Вторая рассылка поверх идущей — почти всегда двойное нажатие
    if (await this.prisma.news.findFirst({ where: { finishedAt: null } }))
      throw new ConflictException('Предыдущая рассылка ещё идёт');
    const ids = await this.recipientIds();
    if (!ids.length) throw new ConflictException('Некому отправлять');
    const news = await this.prisma.news.create({
      data: {
        ...this.content(dto),
        // Имя файла сервер уже выбрал в стейджинге, перенос — после записи в БД
        imagePath: image ? `news/${image.filename}` : null,
        deliveries: { createMany: { data: ids.map((userId) => ({ userId })) } },
      },
    });
    if (image) this.uploads.commitToCategory(image.path, 'news');
    this.logger.log(`Новость id=${news.id}: получателей ${ids.length}`);
  }

  public async unsubscribe(userId: number): Promise<void> {
    await this.prisma.sportProfile.updateMany({
      where: { userId },
      data: { newsEnabled: false },
    });
    // Отметка поля: старая офлайн-правка с телефона не подпишет обратно
    await stampFields(this.prisma, 'profile', userId, ['newsEnabled']);
    this.logger.log(`Отписка от новостей userId=${userId}`);
  }

  // ── Рассылка ────────────────────────────────────────────────────────────

  @Interval(3000)
  public async tick(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const news = await this.prisma.news.findFirst({
        where: { finishedAt: null },
        orderBy: { id: 'asc' },
      });
      if (news) await this.sendBatch(news);
    } catch (error) {
      this.logger.error('Тик рассылки упал', (error as Error).stack);
    } finally {
      this.running = false;
    }
  }

  private async sendBatch(news: News): Promise<void> {
    const batch = await this.prisma.newsDelivery.findMany({
      where: { newsId: news.id, status: 'PENDING' },
      include: { user: { include: { sportProfile: true } } },
      take: NEWS_BATCH,
    });
    if (!batch.length) return this.finish(news.id);

    const message = this.message(
      news,
      news.imagePath
        ? path.join(this.uploads.uploadRoot, news.imagePath)
        : undefined,
    );
    for (const { userId, user } of batch) {
      const key = { newsId_userId: { newsId: news.id, userId } };
      // Пока шла рассылка, мог отписаться — это не «не дошло»
      if (!user.sportProfile?.newsEnabled) {
        await this.prisma.newsDelivery.delete({ where: key });
        continue;
      }
      // Отметка до отправки: после падения посреди неё человек не получит дубль
      await this.prisma.newsDelivery.update({
        where: key,
        data: { status: 'SENDING' },
      });
      const delivered = await this.sender.send(user, message);
      await this.prisma.newsDelivery.update({
        where: key,
        data: { status: delivered ? 'SENT' : 'FAILED' },
      });
    }
  }

  private async finish(newsId: number): Promise<void> {
    // Зависшие в SENDING — след рестарта: дошло или нет, неизвестно
    await this.prisma.newsDelivery.updateMany({
      where: { newsId, status: 'SENDING' },
      data: { status: 'FAILED' },
    });
    await this.prisma.news.update({
      where: { id: newsId },
      data: { finishedAt: new Date() },
    });
    this.logger.log(`Новость id=${newsId} разослана`);
  }

  // ── Вспомогательное ─────────────────────────────────────────────────────

  private async recipientIds(): Promise<number[]> {
    const [profiles, blocked] = await Promise.all([
      this.prisma.sportProfile.findMany({
        where: { onboardedAt: { not: null }, newsEnabled: true },
        include: { user: true },
      }),
      this.prisma.blockedAccount.findMany({
        select: { channel: true, externalId: true },
      }),
    ]);
    const blockedKeys = new Set(
      blocked.map((b) => `${b.channel}:${b.externalId}`),
    );
    return profiles
      .filter(
        ({ user }) =>
          !blockedKeys.has(`TELEGRAM:${user.telegramId}`) &&
          !blockedKeys.has(`MAX:${user.maxId}`) &&
          (['TELEGRAM', 'MAX'] as const).some((channel) =>
            this.registry.get(channel)?.canDeliver(user),
          ),
      )
      .map(({ userId }) => userId);
  }

  private content(dto: CreateNewsDto): NewsContent {
    return {
      text: dto.text.trim(),
      screen: dto.screen || null,
      screenText: dto.screen ? dto.screenText?.trim() || null : null,
      linkText: dto.linkUrl ? (dto.linkText?.trim() ?? null) : null,
      linkUrl: dto.linkUrl || null,
    };
  }

  private message(news: NewsContent, imagePath?: string): MessengerMessage {
    const rows: MessengerButton[][] = [];
    if (news.screen)
      rows.push([
        appBtn(
          NEWS_SCREENS[news.screen],
          news.screenText ?? '🚀 Открыть приложение',
        ),
      ]);
    if (news.linkUrl && news.linkText)
      rows.push([linkBtn(news.linkText, news.linkUrl)]);
    rows.push([btn('🔕 Не присылать новости', NEWS_OFF_PAYLOAD)]);
    const message = msg(news.text, rows);
    return imagePath ? { ...message, image: { path: imagePath } } : message;
  }
}
