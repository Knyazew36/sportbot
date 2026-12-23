import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { BotChannel } from '@/generated/prisma/client';
import { AuthChannel } from '@/miniapp/decorators/auth-channel.decorator';
import { SportAuth } from '@/miniapp/decorators/sport-auth.decorator';

import { AccountSummaryResponseDto } from './dto/account-summary.response.dto';
import { LinkChannelDto } from './dto/link-channel.dto';
import { LinkCodeDto } from './dto/link-code.dto';
import { LinkCodeResponseDto } from './dto/link-code.response.dto';
import { LinkEmailCodeResponseDto } from './dto/link-email-code.response.dto';
import { LinkEmailConfirmDto } from './dto/link-email-confirm.dto';
import { LinkEmailRequestDto } from './dto/link-email-request.dto';
import { LinkEmailUnlinkDto } from './dto/link-email-unlink.dto';
import { LinkEmailUnlinkResponseDto } from './dto/link-email-unlink.response.dto';
import { LinkNotifyDto } from './dto/link-notify.dto';
import { LinkStateResponseDto } from './dto/link-state.response.dto';
import { LinkAppService } from './link-app.service';

@ApiTags('link')
@Controller('link')
@SportAuth()
export class LinkController {
  constructor(private readonly linkAppService: LinkAppService) {}

  @Get('state')
  @Swagger({
    title: 'Способы входа, что можно отвязать и куда писать',
    response: LinkStateResponseDto,
    bearerAuth: true,
  })
  public state(@CurrentUser('id') userId: number) {
    return this.linkAppService.state(userId);
  }

  @Post('code/create')
  @Swagger({
    title: 'Ссылка для привязки мессенджера',
    body: LinkCodeDto,
    response: LinkCodeResponseDto,
    bearerAuth: true,
  })
  public createCode(
    @CurrentUser('id') userId: number,
    @Body() dto: LinkCodeDto,
  ) {
    return this.linkAppService.createCode(userId, dto.channel);
  }

  @Post('unlink')
  @Swagger({
    title: 'Отвязать мессенджер (если остаётся другой способ входа)',
    body: LinkChannelDto,
    response: LinkStateResponseDto,
    bearerAuth: true,
  })
  public unlink(
    @CurrentUser('id') userId: number,
    @Body() dto: LinkChannelDto,
  ) {
    return this.linkAppService.unlink(userId, dto.channel);
  }

  @Get('summary')
  @Swagger({
    title: 'Что есть в аккаунте — для экрана конфликта с данными телефона',
    response: AccountSummaryResponseDto,
    bearerAuth: true,
  })
  public summary(@CurrentUser('id') userId: number) {
    return this.linkAppService.summary(userId);
  }

  @Post('email/request')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Swagger({
    title: 'Привязать почту: отправить код на адрес',
    body: LinkEmailRequestDto,
    response: LinkEmailCodeResponseDto,
    bearerAuth: true,
  })
  public requestEmail(
    @CurrentUser('id') userId: number,
    @Body() dto: LinkEmailRequestDto,
  ) {
    return this.linkAppService.requestEmail(userId, dto.email);
  }

  @Post('email/confirm')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Swagger({
    title: 'Привязать почту: подтвердить кодом из письма',
    body: LinkEmailConfirmDto,
    response: LinkStateResponseDto,
    bearerAuth: true,
  })
  public confirmEmail(
    @CurrentUser('id') userId: number,
    @Body() dto: LinkEmailConfirmDto,
  ) {
    return this.linkAppService.confirmEmail(userId, dto);
  }

  @Post('email/unlink')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Swagger({
    title:
      'Отвязать почту (если остаётся мессенджер); прежние сессии завершаются, в ответе новый токен',
    body: LinkEmailUnlinkDto,
    response: LinkEmailUnlinkResponseDto,
    bearerAuth: true,
  })
  public unlinkEmail(
    @CurrentUser('id') userId: number,
    @Body() dto: LinkEmailUnlinkDto,
    @AuthChannel() channel: BotChannel | null,
  ) {
    return this.linkAppService.unlinkEmail(
      userId,
      !!channel,
      dto.currentPassword,
    );
  }

  @Post('notify')
  @Swagger({
    title: 'Куда присылать вопросы и напоминания',
    body: LinkNotifyDto,
    response: LinkStateResponseDto,
    bearerAuth: true,
  })
  public notify(@CurrentUser('id') userId: number, @Body() dto: LinkNotifyDto) {
    return this.linkAppService.notify(userId, dto.channels);
  }
}
