import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import {
  SportAuth,
  SportAuthOptional,
} from '@/miniapp/decorators/sport-auth.decorator';

import { SyncMergeDto } from './dto/merge/sync-merge.dto';
import { SyncMergeResponseDto } from './dto/merge/sync-merge.response.dto';
import { SyncCatalogResponseDto } from './dto/sync-catalog.response.dto';
import { SyncPullQueryDto } from './dto/sync-pull.query.dto';
import { SyncPullResponseDto } from './dto/sync-pull.response.dto';
import { SyncPushDto } from './dto/sync-push.dto';
import { SyncPushResponseDto } from './dto/sync-push.response.dto';
import { SyncCatalogService } from './sync-catalog.service';
import { SyncMergeService } from './sync-merge.service';
import { SyncPullService } from './sync-pull.service';
import { SyncPushService } from './sync-push.service';

/** Офлайн-синк мобилки: локальная база на телефоне сливается с сервером. */
@ApiTags('sync')
@Controller('sync')
export class SyncController {
  constructor(
    private readonly pullService: SyncPullService,
    private readonly pushService: SyncPushService,
    private readonly catalogService: SyncCatalogService,
    private readonly mergeService: SyncMergeService,
  ) {}

  @Post('push')
  @SportAuth()
  @Swagger({
    title: 'Применить операции из офлайн-очереди телефона',
    body: SyncPushDto,
    response: SyncPushResponseDto,
    bearerAuth: true,
  })
  public async push(
    @CurrentUser('id') userId: number,
    @Body() dto: SyncPushDto,
  ): Promise<SyncPushResponseDto> {
    return { results: await this.pushService.push(userId, dto.ops) };
  }

  @Post('merge')
  @SportAuth()
  @Swagger({
    title: 'Добавить в аккаунт записи, сделанные на телефоне без него',
    body: SyncMergeDto,
    response: SyncMergeResponseDto,
    bearerAuth: true,
  })
  public async merge(
    @CurrentUser('id') userId: number,
    @Body() dto: SyncMergeDto,
  ): Promise<SyncMergeResponseDto> {
    return { skipped: await this.mergeService.merge(userId, dto) };
  }

  @Get('pull')
  @SportAuth()
  @Swagger({
    title: 'Изменения данных пользователя с курсора; без курсора — снимок',
    query: SyncPullQueryDto,
    response: SyncPullResponseDto,
    bearerAuth: true,
  })
  public pull(
    @CurrentUser('id') userId: number,
    @Query() query: SyncPullQueryDto,
  ) {
    return this.pullService.pull(userId, query.since);
  }

  @Get('catalog')
  @SportAuthOptional()
  @Swagger({
    title: 'Справочник для офлайна: упражнения, растяжки, мышцы, суставы, теги (гостю — без личных черновиков)',
    query: SyncPullQueryDto,
    response: SyncCatalogResponseDto,
    bearerAuth: true,
  })
  public catalog(
    @CurrentUser('id') userId: number | undefined,
    @Query() query: SyncPullQueryDto,
  ) {
    return this.catalogService.catalogOf(userId, query.since);
  }
}
