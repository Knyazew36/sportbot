import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { Swagger } from '@/common/decorators/swagger/swagger.decorator';
import { SportAdmin } from '@/miniapp/decorators/sport-auth.decorator';
import { CleanupStagedUploadsInterceptor } from '@/upload/cleanup-staged-uploads.interceptor';
import { imageUploadInterceptorOptions } from '@/upload/upload.utils';

import { CreateNewsDto } from './dto/create-news.dto';
import {
  NewsAudienceResponseDto,
  NewsResponseDto,
} from './dto/news.response.dto';
import { NewsService } from './news.service';

const IMAGE_UPLOAD = [
  CleanupStagedUploadsInterceptor,
  FileInterceptor('image', imageUploadInterceptorOptions()),
];

@ApiTags('news')
@Controller('news')
@SportAdmin()
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('list')
  @Swagger({
    title: 'Последние рассылки с итогами',
    response: NewsResponseDto,
    plainArray: true,
    bearerAuth: true,
  })
  public list() {
    return this.newsService.list();
  }

  @Get('audience')
  @Swagger({
    title: 'Сколько людей получит новость',
    response: NewsAudienceResponseDto,
    bearerAuth: true,
  })
  public audience() {
    return this.newsService.audience();
  }

  @Post('test')
  @UseInterceptors(...IMAGE_UPLOAD)
  @ApiConsumes('multipart/form-data')
  @Swagger({
    title: 'Прислать новость только себе',
    body: CreateNewsDto,
    bearerAuth: true,
  })
  public test(
    @CurrentUser('id') userId: number,
    @Body() dto: CreateNewsDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.newsService.test(userId, dto, image);
  }

  @Post('send')
  @UseInterceptors(...IMAGE_UPLOAD)
  @ApiConsumes('multipart/form-data')
  @Swagger({
    title: 'Разослать новость всем подписанным',
    body: CreateNewsDto,
    bearerAuth: true,
  })
  public send(
    @Body() dto: CreateNewsDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.newsService.create(dto, image);
  }
}
