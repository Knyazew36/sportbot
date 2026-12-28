import { Module } from '@nestjs/common';

import { ProfileModule } from '@/profile/profile.module';
import { SyncModule } from '@/sync/sync.module';

import { FastingController } from './fasting.controller';
import { FastingSyncService } from './fasting-sync.service';
import { FastingService } from './fasting.service';

@Module({
  imports: [ProfileModule, SyncModule],
  controllers: [FastingController],
  providers: [FastingService, FastingSyncService],
  exports: [FastingService],
})
export class FastingModule {}
