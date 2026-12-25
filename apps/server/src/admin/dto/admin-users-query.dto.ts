import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

import { PaginationQueryDto } from '@/common/type/pagination-query.dto';

export const ADMIN_USERS_SORT = ['active', 'recent', 'new'] as const;

export class AdminUsersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ADMIN_USERS_SORT,
    default: 'active',
    description:
      'active — только тренировавшиеся за 30 дней, чаще — выше; recent — по последней тренировке; new — по регистрации',
  })
  @IsOptional()
  @IsIn(ADMIN_USERS_SORT)
  filter_sort?: (typeof ADMIN_USERS_SORT)[number];
}
