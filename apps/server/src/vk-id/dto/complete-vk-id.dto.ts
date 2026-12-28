import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CompleteVkIdDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  state!: string;

  @ApiProperty({ description: 'Код авторизации от VK ID SDK' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  code!: string;

  @ApiProperty({ description: 'device_id от VK ID SDK' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  deviceId!: string;
}
