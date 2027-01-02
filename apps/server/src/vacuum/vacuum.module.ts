import { Module } from '@nestjs/common';

import { VacuumController } from './vacuum.controller';
import { VacuumService } from './vacuum.service';

@Module({
  controllers: [VacuumController],
  providers: [VacuumService],
})
export class VacuumModule {}
