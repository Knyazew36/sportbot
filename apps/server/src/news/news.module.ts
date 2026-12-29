import { Module } from '@nestjs/common';

import { NewsBot } from './news.bot';
import { NewsController } from './news.controller';
import { NewsService } from './news.service';

@Module({
  controllers: [NewsController],
  providers: [NewsService, NewsBot],
})
export class NewsModule {}
