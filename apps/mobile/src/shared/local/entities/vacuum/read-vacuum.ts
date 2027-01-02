import { desc } from 'drizzle-orm';

import type { VacuumSessionProgress } from '@sportbot/api/entities/vacuum';

import type { LocalDb } from '@/shared/db';
import { vacuumSessions } from '@/shared/db/schema';

/** У записанного без сети занятия серверного id ещё нет — строка опознаётся по clientId */
export type LocalVacuumSession = VacuumSessionProgress & { clientId: string; id: number | null };

/** Занятия, свежие первыми: из них же подбираются уровень и поза следующего */
export const readVacuumSessions = (db: Pick<LocalDb, 'select'>): LocalVacuumSession[] =>
  db
    .select()
    .from(vacuumSessions)
    .orderBy(desc(vacuumSessions.startedAt))
    .all()
    .map(({ updatedAt: _, ...session }) => session);
