import { ApiProperty } from '@nestjs/swagger';

export class VacuumSessionDeletedResponseDto {
  @ApiProperty({ description: 'id удалённого занятия' })
  id: number;
}
