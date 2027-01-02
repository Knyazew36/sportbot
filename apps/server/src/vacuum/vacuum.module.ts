import { Module } from '@nestjs/common';

import { SyncModule } from '@/sync/sync.module';

import { VacuumSyncService } from './vacuum-sync.service';
import { VacuumController } from './vacuum.controller';
import { VacuumService } from './vacuum.service';

@Module({
  imports: [SyncModule],
  controllers: [VacuumController],
  providers: [VacuumService, VacuumSyncService],
})
export class VacuumModule {}
