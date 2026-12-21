import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ImportProgramDto {
  @ApiProperty({
    description:
      'Ответ нейросети или файл целиком: из текста берётся JSON-блок плана sportbot.plan/1',
  })
  @IsString()
  @MinLength(2, { message: 'Вставь текст с планом' })
  @MaxLength(90_000, { message: 'Текст слишком длинный — оставь только блок плана' })
  text: string;
}
