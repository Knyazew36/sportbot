import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Swagger } from '@/common/decorators/swagger/swagger.decorator';

import { AppVersionService } from './app-version.service';
import { AppVersionResponseDto } from './dto/app-version.response.dto';

// Без авторизации: старое приложение должно узнать об обновлении и гостем, и с протухшим токеном
@ApiTags('app-version')
@Controller('app-version')
export class AppVersionController {
  constructor(private readonly appVersion: AppVersionService) {}

  @Get()
  @Swagger({
    title: 'Минимальная поддерживаемая версия мобильного приложения',
    response: AppVersionResponseDto,
  })
  public get() {
    return this.appVersion.get();
  }
}
