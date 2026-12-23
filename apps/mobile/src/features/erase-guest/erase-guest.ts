import { forgetGuest } from '@/shared/api';
import { clearTransferMark } from '@/shared/api/model/guest-transfer';
import { queryClient } from '@/shared/api/query-client';
import { markGuestDbForDeletion } from '@/shared/db';
import { LOCAL_ROOT } from '@/shared/local/local-query';
import { toast } from '@/shared/ui/kit/toast';
import { hideWorkoutLive } from '@/widgets/workout-live/model/use-workout-live';

/**
 * Сначала отметка, потом флаги: закрой приложение в любой момент — старая база не откроется.
 * Файл удаляет DbProvider, когда гвард уведёт на приветствие и размонтирует его
 */
export const eraseGuestData = () => {
  markGuestDbForDeletion();
  forgetGuest();
  // Стёртые записи переносить некуда: незаконченный перенос снимается вместе с ними
  clearTransferMark();
  queryClient.removeQueries({ queryKey: [LOCAL_ROOT] });
  hideWorkoutLive();
  toast.success('Данные стёрты');
};
