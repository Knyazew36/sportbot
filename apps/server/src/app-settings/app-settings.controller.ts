import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { SportAdmin } from '@/miniapp/decorators/sport-auth.decorator';

import { AppSettingsService } from './app-settings.service';
import { AppSettingsResponseDto } from './dto/app-settings.response.dto';
import { UpdateAppSettingsDto } from './dto/update-app-settings.dto';

@ApiTags('app-settings')
@Controller('app-settings')
export class AppSettingsController {
  constructor(private readonly appSettings: AppSettingsService) {}

  // Без авторизации: настройки нужны уже на экране входа
  @Get()
  @Swagger({
    title: 'Настройки приложения',
    response: AppSettingsResponseDto,
  })
  public get() {
    return this.appSettings.get();
  }

  @Post('update')
  @SportAdmin()
  @Swagger({
    title: 'Изменить настройки приложения (администратор)',
    body: UpdateAppSettingsDto,
    response: AppSettingsResponseDto,
    bearerAuth: true,
  })
  public update(@Body() dto: UpdateAppSettingsDto) {
    return this.appSettings.update(dto);
  }
}
