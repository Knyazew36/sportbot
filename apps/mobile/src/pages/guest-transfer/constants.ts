import { pluralize } from '@front-cmdt/utils/pluralize';

import type { AccountSummary } from '@sportbot/api/entities/guest-transfer';

import type { GuestData } from '@/shared/db/guest-transfer';
import { formatDate } from '@/shared/lib/format';

export type Side = 'merge' | 'phone' | 'account';

type Totals = Pick<GuestData, 'workouts' | 'since' | 'programs'>;

const workoutsText = (count: number) => pluralize(count, ['тренировка', 'тренировки', 'тренировок']);
const programsText = (count: number) => pluralize(count, ['программа', 'программы', 'программ']);

export const totalsText = ({ workouts, since, programs }: Totals): string => {
  if (workouts && since) return `${workoutsText(workouts)}, с ${formatDate(since, 'd MMMM yyyy')}`;
  return `${workoutsText(workouts)}, ${programsText(programs)}`;
};

export const MERGE_TEXT = 'Тренировки и замеры из обоих. Профиль и настройки из аккаунта';

export const CHOICES: { side: Side; title: string }[] = [
  { side: 'merge', title: 'Объединить' },
  { side: 'phone', title: 'С телефона' },
  { side: 'account', title: 'Из аккаунта' },
];

/** Что именно пропадёт навсегда, если оставить выбранное */
export const eraseText = (side: Exclude<Side, 'merge'>, phone: GuestData, account: AccountSummary, accountPending: boolean): string => {
  if (side === 'account')
    return `С телефона сотрутся записи без аккаунта: ${workoutsText(phone.workouts)}, ${programsText(phone.programs)}, вес тела и настройки. Вернуть их будет нельзя.`;
  const pending = accountPending ? ' Пропадут и правки аккаунта, которые ещё не ушли с этого телефона.' : '';
  return `Из аккаунта сотрутся ${workoutsText(account.workouts)}, ${programsText(account.programs)}, вес тела, паузы, ограничения, растяжка и вакуум.${pending} Вернуть их будет нельзя. Вход и друзья останутся. Пол, дни тренировок и другие настройки, заданные на телефоне, заменят настройки аккаунта.`;
};
