import { ApiProperty } from '@nestjs/swagger';

export class StatsExportResponseDto {
  @ApiProperty({ example: 'sportbot-2026-12-21-3m.md' })
  fileName: string;

  @ApiProperty({
    description:
      'Markdown: профиль, итоги, история, справочник и JSON-блок плана для импорта',
  })
  text: string;
}
