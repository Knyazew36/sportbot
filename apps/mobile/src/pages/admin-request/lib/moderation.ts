import type { ModerationValues } from '@sportbot/api/entities/admin';
import { type Equipment, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';
import { WEIGHT_MODE_LABEL, type WeightMode } from '@sportbot/api/lib/weight-mode';

export type Outcome = ModerationValues['outcome'];

export const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: 'approve', label: 'Одобрить' },
  { value: 'edit', label: 'С правками' },
  { value: 'duplicate', label: 'Дубль' },
  { value: 'reject', label: 'Отклонить' },
];

// Что получит автор и что станет с черновиком (business-tz, 5.6)
export const OUTCOME_HINT: Record<Outcome, string> = {
  approve: 'Запись попадёт в общий справочник, у автора черновик заменится на неё.',
  edit: 'Поправь название, допиши технику, картинку, инвентарь и суставы — запись попадёт в справочник уже с ними.',
  duplicate: 'Черновик заменится выбранной записью во всех программах, история весов перенесётся.',
  reject: 'Запись останется личным черновиком автора, в справочник не попадёт.',
};

export const EQUIPMENT = (Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((value) => ({
  value,
  label: EQUIPMENT_LABEL[value],
}));
export const WEIGHT_MODES = (Object.keys(WEIGHT_MODE_LABEL) as WeightMode[]).map((value) => ({
  value,
  label: WEIGHT_MODE_LABEL[value],
}));
