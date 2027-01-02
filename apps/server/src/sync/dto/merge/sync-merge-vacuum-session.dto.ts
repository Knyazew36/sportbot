import { CreateVacuumSessionDto } from '@/vacuum/dto/create-vacuum-session.dto';

/** Занятие вакуумом гостя: проверки те же, что при записи занятия. */
export class SyncMergeVacuumSessionDto extends CreateVacuumSessionDto {}
