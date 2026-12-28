import { ApiProperty } from '@nestjs/swagger';

export class VkIdStartResponseDto {
  @ApiProperty({ description: 'Одноразовый state входа, живёт 10 минут' })
  state!: string;

  @ApiProperty({ description: 'PKCE: SHA-256 от code_verifier, который остаётся на сервере' })
  codeChallenge!: string;
}
