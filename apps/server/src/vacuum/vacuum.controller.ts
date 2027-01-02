import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { SportAuth } from '@/miniapp/decorators/sport-auth.decorator';

import { CreateVacuumSessionDto } from './dto/create-vacuum-session.dto';
import { UpdateVacuumSessionDto } from './dto/update-vacuum-session.dto';
import { VacuumSessionDeletedResponseDto } from './dto/vacuum-session-deleted.response.dto';
import { VacuumSessionListQueryDto } from './dto/vacuum-session-list-query.dto';
import { VacuumSessionResponseDto } from './dto/vacuum-session.response.dto';
import { VacuumService } from './vacuum.service';

const ID_PARAM = { name: 'id', type: Number };

// Права: @SportAuth пускает только вошедшего, а каждая запись ищется с его userId в where
@ApiTags('vacuum')
@Controller('vacuum')
@SportAuth()
export class VacuumController {
  constructor(private readonly vacuumService: VacuumService) {}

  @Post('create')
  @Swagger({
    title:
      'Сохранить занятие вакуумом; повтор с тем же clientId дописывает подходы',
    body: CreateVacuumSessionDto,
    response: VacuumSessionResponseDto,
    bearerAuth: true,
  })
  public create(
    @CurrentUser('id') userId: number,
    @Body() dto: CreateVacuumSessionDto,
  ) {
    return this.vacuumService.create(userId, dto);
  }

  @Get('list')
  @Swagger({
    title: 'Занятия вакуумом, свежие первыми',
    query: VacuumSessionListQueryDto,
    response: VacuumSessionResponseDto,
    isArray: true,
    bearerAuth: true,
  })
  public list(
    @CurrentUser('id') userId: number,
    @Query() query: VacuumSessionListQueryDto,
  ) {
    return this.vacuumService.list(userId, query);
  }

  @Get(':id')
  @Swagger({
    title: 'Одно занятие вакуумом',
    param: ID_PARAM,
    response: VacuumSessionResponseDto,
    bearerAuth: true,
  })
  public one(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.vacuumService.one(userId, id);
  }

  @Post('update/:id')
  @Swagger({
    title: 'Изменить занятие вакуумом',
    param: ID_PARAM,
    body: UpdateVacuumSessionDto,
    response: VacuumSessionResponseDto,
    bearerAuth: true,
  })
  public update(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVacuumSessionDto,
  ) {
    return this.vacuumService.update(userId, id, dto);
  }

  @Post('delete/:id')
  @Swagger({
    title: 'Удалить занятие вакуумом',
    param: ID_PARAM,
    response: VacuumSessionDeletedResponseDto,
    bearerAuth: true,
  })
  public async remove(
    @CurrentUser('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<VacuumSessionDeletedResponseDto> {
    await this.vacuumService.remove(userId, id);
    return { id };
  }
}
