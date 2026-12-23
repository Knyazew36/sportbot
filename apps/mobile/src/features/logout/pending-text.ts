import { pluralize } from '@front-cmdt/utils/pluralize';

export const pendingText = (count: number, expired: boolean): string => {
  const unsent = pluralize(count, ['правка не отправлена', 'правки не отправлены', 'правок не отправлено']);
  const rest = pluralize(
    count,
    [
      'останется на телефоне и уйдёт',
      'останутся на телефоне и уйдут',
      'останутся на телефоне и уйдут',
    ],
    { withCount: false },
  );
  const reason = expired ? 'Сессия закончилась, отправить сейчас нельзя. ' : '';
  return `${reason}${unsent}: ${rest}, когда войдёшь снова.`;
};
