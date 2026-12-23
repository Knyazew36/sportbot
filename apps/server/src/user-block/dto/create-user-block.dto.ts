import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateUserBlockDto {
  @ApiProperty({ description: 'Кого заблокировать' })
  @IsInt()
  @IsPositive()
  userId: number;
}
