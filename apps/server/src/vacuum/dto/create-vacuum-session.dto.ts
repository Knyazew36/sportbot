import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsISO8601,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

import { VacuumPose } from '@/generated/prisma/client';

import {
  VACUUM_MAX_HOLD_SECONDS,
  VACUUM_MAX_HOLDS,
  VACUUM_MAX_LEVEL,
} from '../vacuum.constants';

export class CreateVacuumSessionDto {
  @ApiProperty({
    description: 'uuid занятия с клиента: повтор не создаёт вторую запись',
  })
  @IsUUID()
  clientId: string;

  @ApiProperty({
    example: '2027-01-02',
    description: 'День занятия по часам пользователя',
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Дата в формате ГГГГ-ММ-ДД' })
  @IsISO8601({ strict: true }, { message: 'Такой даты нет' })
  date: string;

  @ApiProperty({ description: 'Начало занятия (ISO)' })
  @IsISO8601({}, { message: 'Время в формате ISO' })
  startedAt: string;

  @ApiProperty({ minimum: 1, maximum: VACUUM_MAX_LEVEL })
  @IsInt()
  @Min(1)
  @Max(VACUUM_MAX_LEVEL)
  level: number;

  @ApiPropertyOptional({
    enum: VacuumPose,
    enumName: 'VacuumPose',
    description: 'Поза; без неё берётся по уровню',
  })
  // Не IsOptional: он пропустил бы null, а колонка обязательная
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(VacuumPose, { message: 'Неизвестная поза' })
  pose?: VacuumPose;

  @ApiProperty({ description: 'Цель: сколько подходов' })
  @IsInt()
  @Min(1)
  @Max(VACUUM_MAX_HOLDS)
  targetHolds: number;

  @ApiProperty({ description: 'Цель: секунд удержания в подходе' })
  @IsInt()
  @Min(1)
  @Max(VACUUM_MAX_HOLD_SECONDS)
  targetSeconds: number;

  @ApiProperty({
    type: [Number],
    description: 'Все выполненные подходы, секунды',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(VACUUM_MAX_HOLDS)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(VACUUM_MAX_HOLD_SECONDS, { each: true })
  holds: number[];
}
