import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { Swagger } from '@/common/decorators/swagger/swagger.decorator';

import { CompleteVkIdDto } from './dto/complete-vk-id.dto';
import { VkIdSessionResponseDto } from './dto/vk-id-session.response.dto';
import { VkIdStartResponseDto } from './dto/vk-id-start.response.dto';
import { VkIdService } from './vk-id.service';

// Публичные эндпоинты: это и есть вход
@ApiTags('vk-id')
@Controller('auth/vk-id')
export class VkIdController {
  constructor(private readonly vkIdService: VkIdService) {}

  @Post('start')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Swagger({
    title: 'Начать вход через VK ID: state и PKCE challenge для SDK',
    response: VkIdStartResponseDto,
  })
  public start() {
    return this.vkIdService.start();
  }

  @Post('complete')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Swagger({
    title: 'Завершить вход через VK ID: обмен кода на сессию',
    body: CompleteVkIdDto,
    response: VkIdSessionResponseDto,
  })
  public complete(@Body() dto: CompleteVkIdDto) {
    return this.vkIdService.complete(dto);
  }
}
