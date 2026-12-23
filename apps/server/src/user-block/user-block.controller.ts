import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { SportAuth } from '@/miniapp/decorators/sport-auth.decorator';

import { CreateUserBlockDto } from './dto/create-user-block.dto';
import { UserBlockResponseDto } from './dto/user-block.response.dto';
import { UserBlockService } from './user-block.service';

const ID_PARAM = { name: 'id', type: Number };

// update нет: у блокировки нечего менять
@ApiTags('user-block')
@Controller('user-block')
@SportAuth()
export class UserBlockController {
  constructor(private readonly blocks: UserBlockService) {}

  @Post('create')
  @Swagger({
    title: 'Заблокировать пользователя',
    body: CreateUserBlockDto,
    response: UserBlockResponseDto,
    bearerAuth: true,
  })
  public create(
    @CurrentUser('id') userId: number,
    @Body() dto: CreateUserBlockDto,
  ) {
    return this.blocks.create(userId, dto.userId);
  }

  @Get('list')
  @Swagger({
    title: 'Кого я заблокировал',
    response: UserBlockResponseDto,
    plainArray: true,
    bearerAuth: true,
  })
  public list(@CurrentUser('id') userId: number) {
    return this.blocks.list(userId);
  }

  @Get(':id')
  @Swagger({
    title: 'Одна блокировка',
    param: ID_PARAM,
    response: UserBlockResponseDto,
    bearerAuth: true,
  })
  public find(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.blocks.find(userId, id);
  }

  @Post('delete/:id')
  @Swagger({ title: 'Разблокировать', param: ID_PARAM, bearerAuth: true })
  public remove(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.blocks.remove(userId, id);
  }
}
