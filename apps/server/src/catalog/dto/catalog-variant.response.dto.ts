import { ApiProperty } from '@nestjs/swagger';

export class CatalogVariantResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;
}
