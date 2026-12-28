import { Module } from '@nestjs/common';

import { AppSettingsModule } from '@/app-settings/app-settings.module';

import { AppVersionController } from './app-version.controller';
import { AppVersionService } from './app-version.service';

@Module({
  imports: [AppSettingsModule],
  controllers: [AppVersionController],
  providers: [AppVersionService],
})
export class AppVersionModule {}
