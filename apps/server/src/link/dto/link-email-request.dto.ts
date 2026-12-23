import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, MaxLength } from 'class-validator';

export class LinkEmailRequestDto {
  @ApiProperty({ description: 'Почта, которую привязываем' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Некорректный email' })
  @MaxLength(254)
  email: string;
}
