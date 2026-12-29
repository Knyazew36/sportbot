import { Injectable } from '@nestjs/common';

import { BotContext, BotFeature, BotHandler, msg } from '@/bot';

import { NewsService } from './news.service';

/** Отписка кнопкой под новостью (`nw`). */
@Injectable()
@BotHandler({ prefixes: ['nw'] })
export class NewsBot implements BotFeature {
  constructor(private readonly news: NewsService) {}

  public async onCallback(ctx: BotContext): Promise<void> {
    await this.news.unsubscribe(ctx.user.id);
    // Саму новость не затираем — отвечаем отдельно
    await ctx.reply(
      msg('Больше не буду присылать новости. Вернуть: /settings'),
    );
  }
}
