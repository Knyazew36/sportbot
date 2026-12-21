import { StatsExportQueryDto } from './stats-export-query.dto';

/** Тот же период, что и у выгрузки: бот пришлёт этот же файл в чат. */
export class SendStatsExportDto extends StatsExportQueryDto {}
