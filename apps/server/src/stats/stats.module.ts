import { Module } from '@nestjs/common';

import { StatsAppService } from './stats-app.service';
import { StatsBot } from './stats.bot';
import { StatsExportService } from './stats-export.service';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';

@Module({
  controllers: [StatsController],
  providers: [StatsService, StatsAppService, StatsExportService, StatsBot],
  exports: [StatsService, StatsBot],
})
export class StatsModule {}
