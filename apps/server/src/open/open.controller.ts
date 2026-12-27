import { Controller, Get, Headers, Query, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';

import { Swagger } from '@/common/decorators/swagger/swagger.decorator';

import { OpenQueryDto } from './dto/open-query.dto';
import { OpenService } from './open.service';

// Без авторизации: ссылку открывают из чата в браузере. В схему не попадает — это HTML, а не API
@ApiExcludeController()
@Controller('open')
export class OpenController {
  constructor(private readonly open: OpenService) {}

  @Get()
  @Swagger({ title: 'Страница-развилка: приложение, мессенджер или стор' })
  public page(
    @Query() query: OpenQueryDto,
    @Headers('user-agent') userAgent: string | undefined,
    @Res() res: Response,
  ): void {
    res.type('html').send(this.open.page(query.to, userAgent));
  }
}
