import { Module } from '@nestjs/common';

import { AvatarModule } from '@/avatar/avatar.module';
import { CatalogModule } from '@/catalog/catalog.module';
import { PlanModule } from '@/plan/plan.module';
import { UploadModule } from '@/upload/upload.module';

import { SyncCatalogService } from './sync-catalog.service';
import { SyncMergeService } from './sync-merge.service';
import { SyncPullService } from './sync-pull.service';
import { SyncPushService } from './sync-push.service';
import { SyncController } from './sync.controller';

@Module({
  imports: [AvatarModule, CatalogModule, UploadModule, PlanModule],
  controllers: [SyncController],
  providers: [SyncMergeService, SyncPullService, SyncPushService, SyncCatalogService],
  exports: [SyncPushService],
})
export class SyncModule {}
