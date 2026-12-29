import type { ExerciseCreateValues, StretchFormValues } from '@sportbot/api/entities/catalog';
import { normalizeName } from '@sportbot/api/lib/catalog-search';
import { weightModeFor } from '@sportbot/api/lib/weight-mode';

import type { LocalDb } from '@/shared/db/client';
import { exercises, stretches } from '@/shared/db/schema';
import { nextLocalId } from '@/shared/sync/outbox';

/**
 * Своё упражнение гостя: черновик с отрицательным id только на телефоне. В очередь синка не кладём —
 * на сервер оно уходит при входе, до переноса гостевой базы (features/guest-transfer)
 */
export const createLocalExercise = (db: LocalDb, values: ExerciseCreateValues): { id: number; name: string } =>
  db.transaction((tx) => {
    const id = nextLocalId(tx);
    const name = values.name.replace(/\s+/g, ' ');
    tx.insert(exercises)
      .values({
        id,
        name,
        nameNormalized: normalizeName(name),
        technique: values.technique,
        steps: values.steps,
        mistakes: values.mistakes,
        imageUrl: null,
        imageEndUrl: null,
        imageCredit: null,
        videoUrl: values.videoUrl,
        equipment: values.equipment,
        measure: values.measure,
        weightMode: values.weightMode ?? weightModeFor(values.equipment),
        variantGroup: null,
        draft: true,
        muscles: [
          ...values.primary.map((muscleId) => ({ muscleId, role: 'PRIMARY' as const })),
          ...values.secondary
            .filter((muscleId) => !values.primary.includes(muscleId))
            .map((muscleId) => ({ muscleId, role: 'SECONDARY' as const })),
        ],
        jointIds: values.jointIds,
        updatedAt: new Date().toISOString(),
      })
      .run();
    return { id, name };
  });

/** Своя растяжка гостя — как своё упражнение: отрицательный id, на сервер уходит при входе */
export const createLocalStretch = (db: LocalDb, values: StretchFormValues): { id: number; name: string } =>
  db.transaction((tx) => {
    const id = nextLocalId(tx);
    const name = values.name.replace(/\s+/g, ' ');
    tx.insert(stretches)
      .values({
        id,
        name,
        nameNormalized: normalizeName(name),
        howTo: values.howTo,
        steps: values.steps,
        mistakes: values.mistakes,
        imageUrl: null,
        imageEndUrl: null,
        imageCredit: null,
        videoUrl: null,
        feel: null,
        position: null,
        holdSeconds: values.holdSeconds,
        perSide: values.perSide,
        kind: values.kind,
        draft: true,
        muscleIds: values.muscles,
        updatedAt: new Date().toISOString(),
      })
      .run();
    return { id, name };
  });
