import { Module } from '@nestjs/common';

import { AppMessengersSupportModule } from '@/messengers/adapters/app-messengers-support.module';

import { VkIdClient } from './vk-id.client';
import { VkIdController } from './vk-id.controller';
import { VkIdService } from './vk-id.service';

@Module({
  imports: [AppMessengersSupportModule],
  controllers: [VkIdController],
  providers: [VkIdClient, VkIdService],
})
export class VkIdModule {}
