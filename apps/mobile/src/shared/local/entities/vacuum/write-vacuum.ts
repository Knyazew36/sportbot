import { eq } from 'drizzle-orm';

import type { VacuumSessionValues } from '@sportbot/api/entities/vacuum';

import type { LocalDb } from '@/shared/db';
import { vacuumSessions } from '@/shared/db/schema';
import { enqueue } from '@/shared/sync/outbox';

/**
 * Занятие после каждого подхода приходит с полным списком: первый вызов создаёт запись, следующие
 * дописывают подходы. Те же правила, что на сервере: уровень, поза и цель не меняются, а список
 * не длиннее сохранённого ничего не делает
 */
export const saveVacuumSession = (db: LocalDb, { clientId, ...session }: VacuumSessionValues): void =>
  db.transaction((tx) => {
    const stored = tx.select().from(vacuumSessions).where(eq(vacuumSessions.clientId, clientId)).get();
    if (stored && session.holds.length <= stored.holds.length) return;
    const { date, startedAt, level, pose, targetHolds, targetSeconds } = stored ?? session;
    const payload = { date, startedAt, level, pose, targetHolds, targetSeconds, holds: session.holds };
    const updatedAt = new Date().toISOString();
    tx.insert(vacuumSessions)
      .values({ clientId, ...payload, updatedAt })
      .onConflictDoUpdate({ target: vacuumSessions.clientId, set: { holds: session.holds, updatedAt } })
      .run();
    enqueue(tx, { type: 'vacuum.save', entity: 'VacuumSession', clientId, payload });
  });

export const deleteVacuumSession = (db: LocalDb, clientId: string): void =>
  db.transaction((tx) => {
    tx.delete(vacuumSessions).where(eq(vacuumSessions.clientId, clientId)).run();
    enqueue(tx, { type: 'vacuum.delete', entity: 'VacuumSession', clientId, payload: {} });
  });
