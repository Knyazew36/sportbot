import { OmitType, PartialType } from '@nestjs/swagger';

import { CreateVacuumSessionDto } from './create-vacuum-session.dto';

// null не пропускаем: все колонки обязательные
export class UpdateVacuumSessionDto extends PartialType(
  OmitType(CreateVacuumSessionDto, ['clientId'] as const),
  { skipNullProperties: false },
) {}
