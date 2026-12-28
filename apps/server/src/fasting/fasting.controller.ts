import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { SportAuth } from '@/miniapp/decorators/sport-auth.decorator';

import { CreateFastDto } from './dto/create-fast.dto';
import { FastDeletedResponseDto } from './dto/fast-deleted.response.dto';
import { FastListQueryDto } from './dto/fast-list-query.dto';
import { FastResponseDto } from './dto/fast.response.dto';
import { FastingSettingsResponseDto } from './dto/fasting-settings.response.dto';
import { FinishFastDto } from './dto/finish-fast.dto';
import { UpdateFastDto } from './dto/update-fast.dto';
import { UpdateFastingSettingsDto } from './dto/update-fasting-settings.dto';
import { FastingService } from './fasting.service';

// Запись ищем по clientId: он один и в приложении, и в офлайн-синке телефона
const CLIENT_ID_PARAM = { name: 'clientId', type: String };

// Права: @SportAuth пускает только вошедшего, а каждая запись ищется с его userId в where
@ApiTags('fasting')
@Controller('fasting')
@SportAuth()
export class FastingController {
  constructor(private readonly fastingService: FastingService) {}

  // ── Настройки ───────────────────────────────────────────────────────────

  @Get('settings')
  @Swagger({
    title: 'Настройки интервального голодания',
    response: FastingSettingsResponseDto,
    bearerAuth: true,
  })
  public settings(@CurrentUser('id') userId: number) {
    return this.fastingService.settings(userId);
  }

  @Post('settings/update')
  @Swagger({
    title: 'Изменить настройки голодания: режим, напоминания, серия, включение',
    body: UpdateFastingSettingsDto,
    response: FastingSettingsResponseDto,
    bearerAuth: true,
  })
  public updateSettings(
    @CurrentUser('id') userId: number,
    @Body() dto: UpdateFastingSettingsDto,
  ) {
    return this.fastingService.updateSettings(userId, dto);
  }

  // ── Записи ──────────────────────────────────────────────────────────────

  @Post('create')
  @Swagger({
    title: 'Начать голодание (без endedAt) или записать прошедшее',
    body: CreateFastDto,
    response: FastResponseDto,
    bearerAuth: true,
  })
  public create(@CurrentUser('id') userId: number, @Body() dto: CreateFastDto) {
    return this.fastingService.create(userId, dto);
  }

  @Get('list')
  @Swagger({
    title: 'Голодания пользователя, свежие первыми',
    query: FastListQueryDto,
    response: FastResponseDto,
    isArray: true,
    bearerAuth: true,
  })
  public list(
    @CurrentUser('id') userId: number,
    @Query() query: FastListQueryDto,
  ) {
    return this.fastingService.list(userId, query);
  }

  @Get(':clientId')
  @Swagger({
    title: 'Одно голодание',
    param: CLIENT_ID_PARAM,
    response: FastResponseDto,
    bearerAuth: true,
  })
  public one(
    @CurrentUser('id') userId: number,
    @Param('clientId', ParseUUIDPipe) clientId: string,
  ) {
    return this.fastingService.one(userId, clientId);
  }

  @Post('update/:clientId')
  @Swagger({
    title: 'Изменить голодание: не считать в серию, исправить время',
    param: CLIENT_ID_PARAM,
    body: UpdateFastDto,
    response: FastResponseDto,
    bearerAuth: true,
  })
  public update(
    @CurrentUser('id') userId: number,
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Body() dto: UpdateFastDto,
  ) {
    return this.fastingService.update(userId, clientId, dto);
  }

  @Post('finish/:clientId')
  @Swagger({
    title: '«Поел»: закончить идущее голодание',
    param: CLIENT_ID_PARAM,
    body: FinishFastDto,
    response: FastResponseDto,
    bearerAuth: true,
  })
  public finish(
    @CurrentUser('id') userId: number,
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Body() dto: FinishFastDto,
  ) {
    return this.fastingService.finish(userId, clientId, dto.endedAt);
  }

  @Post('delete/:clientId')
  @Swagger({
    title: 'Удалить запись о голодании',
    param: CLIENT_ID_PARAM,
    response: FastDeletedResponseDto,
    bearerAuth: true,
  })
  public async remove(
    @CurrentUser('id') userId: number,
    @Param('clientId', ParseUUIDPipe) clientId: string,
  ): Promise<FastDeletedResponseDto> {
    if (!(await this.fastingService.remove(userId, clientId)))
      throw new NotFoundException('Запись о голодании не найдена.');
    return { clientId };
  }
}
