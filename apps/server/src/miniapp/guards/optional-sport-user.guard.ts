import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { SportAccountService } from '@/bot/sport-account.service';
import { AuthStrategyRegistry } from '@/common/auth-strategy.registry';
import { MultiAuthGuard } from '@/common/guards/multi-auth.guard';
import { RequestWithOrganization } from '@/common/types/request-with-organization';

import { SportUserGuard } from './sport-user.guard';

/**
 * Гость проходит без пользователя, а присланный заголовок проверяется как обычно: тихо принять
 * протухший токен за гостя нельзя — клиент получил бы справочник без своих черновиков и стёр их у себя.
 */
@Injectable()
export class OptionalSportUserGuard implements CanActivate {
  constructor(
    private readonly registry: AuthStrategyRegistry,
    private readonly accounts: SportAccountService,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<RequestWithOrganization>();
    if (!request.header('authorization')) return true;

    await new MultiAuthGuard(this.registry).canActivate(context);
    return new SportUserGuard(this.accounts).canActivate(context);
  }
}
