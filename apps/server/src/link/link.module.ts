import { Module } from '@nestjs/common';

import { AuthModule } from '@/auth/auth.module';
import { PlanModule } from '@/plan/plan.module';
import { ProfileModule } from '@/profile/profile.module';
import { UploadModule } from '@/upload/upload.module';

import { LinkAppService } from './link-app.service';
import { LinkEmailService } from './link-email.service';
import { LinkMergeService } from './link-merge.service';
import { LinkBot } from './link.bot';
import { LinkController } from './link.controller';
import { LinkService } from './link.service';

/** Способы входа аккаунта: мессенджеры и почта (Б15а). */
@Module({
  imports: [AuthModule, PlanModule, ProfileModule, UploadModule],
  controllers: [LinkController],
  providers: [
    LinkService,
    LinkMergeService,
    LinkEmailService,
    LinkAppService,
    LinkBot,
  ],
})
export class LinkModule {}
