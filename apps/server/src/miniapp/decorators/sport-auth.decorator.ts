import { applyDecorators, UseGuards } from '@nestjs/common';

import { MultiAuthGuard } from '@/common/guards/multi-auth.guard';

import { BotAdminGuard } from '../guards/bot-admin.guard';
import { OptionalSportUserGuard } from '../guards/optional-sport-user.guard';
import { SportUserGuard } from '../guards/sport-user.guard';

/** Пользователь Mini App: вход по данным запуска мессенджера и проверка блокировки. */
export const SportAuth = () => UseGuards(MultiAuthGuard, SportUserGuard);

/** Открыто и гостю приложения; с заголовком авторизации — те же проверки, что у SportAuth. */
export const SportAuthOptional = () => UseGuards(OptionalSportUserGuard);

/** Администратор спортбота. */
export const SportAdmin = () =>
  applyDecorators(UseGuards(MultiAuthGuard, SportUserGuard, BotAdminGuard));
