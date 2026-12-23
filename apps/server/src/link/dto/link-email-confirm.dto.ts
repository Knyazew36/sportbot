import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LinkEmailConfirmDto {
  @ApiProperty({ description: '6-значный код из письма', example: '123456' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Код должен состоять из 6 цифр' })
  code: string;

  @ApiPropertyOptional({
    description:
      'Пароль для входа по почте; обязателен, если у аккаунта его ещё нет',
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Пароль должен быть не короче 8 символов' })
  // Предел bcrypt — 72 байта, всё сверх молча обрезается
  @MaxLength(72)
  @Matches(/\S/, { message: 'Пароль не может состоять только из пробелов' })
  password?: string;
}
