import { ApiProperty } from '@nestjs/swagger';

import { FastingStreakMode } from '@/generated/prisma/client';

export class FastingSettingsResponseDto {
  @ApiProperty({ description: 'Голодание включено: расписание и напоминания' })
  enabled: boolean;

  @ApiProperty({
    example: '20:00',
    description: 'Последняя еда, ЧЧ:ММ в поясе пользователя',
  })
  fastStart: string;

  @ApiProperty({ example: 960, description: 'Цель без еды, мин' })
  fastMinutes: number;

  @ApiProperty({
    example: 30,
    description: 'За сколько минут до конца окна еды напомнить; 0 — не надо',
  })
  remindBefore: number;

  @ApiProperty()
  remindStart: boolean;

  @ApiProperty({ description: 'Написать, когда цель взята' })
  remindGoal: boolean;

  @ApiProperty({ enum: FastingStreakMode, enumName: 'FastingStreakMode' })
  streakMode: FastingStreakMode;

  @ApiProperty({ example: 5, description: 'Дней в неделю для серии WEEKLY' })
  weeklyGoal: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Когда принято «не совет врача»; null — ещё не показывали',
  })
  disclaimerAcceptedAt: string | null;
}
