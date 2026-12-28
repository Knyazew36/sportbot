import { ApiProperty } from '@nestjs/swagger';

export class SyncMergeResponseDto {
  @ApiProperty({
    description:
      'Сколько записей пачки не перенесено: в аккаунте своя за ту же дату или строки справочника уже нет',
  })
  skipped: number;
}
