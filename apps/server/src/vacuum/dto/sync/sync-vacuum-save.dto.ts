import { OmitType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

import { CreateVacuumSessionDto } from '../create-vacuum-session.dto';

/** vacuum.save с телефона: занятие целиком, clientId берётся из операции. */
export class SyncVacuumSaveDto extends OmitType(CreateVacuumSessionDto, [
  'clientId',
]) {
  /** Занятие гостя, переезжающее в аккаунт: след удаления ему не помеха */
  @IsOptional()
  @IsBoolean()
  fromGuest?: boolean;
}
