import { LogOut } from 'lucide-react-native';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/kit/AlertDialog';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { pendingText } from './pending-text';
import { useLogout } from './use-logout';

// Выход: токен стёрт — гвард уводит на приветствие, кеш чистится по событию сессии (shared/api/query-client).
// Неотправленные правки лежат в базе этого аккаунта на телефоне и уйдут после входа им же —
// предупреждаем и даём отправить до выхода
export const LogoutButton = () => {
  const flow = useLogout();

  return (
    <>
      <SoftButton variant="tonal" icon={LogOut} onPress={flow.request}>
        Выйти
      </SoftButton>
      {/* absolute — пустой корень диалога не должен добавлять отступ под кнопкой */}
      <AlertDialog open={flow.asking} onOpenChange={flow.setAsking} className="absolute">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Выйти из аккаунта?</AlertDialogTitle>
            <AlertDialogDescription>{pendingText(flow.pending, flow.expired)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <SoftButton variant="ghost" onPress={() => flow.setAsking(false)}>
              Отмена
            </SoftButton>
            <SoftButton variant="tonal" size="lg" disabled={flow.sending} onPress={flow.logoutNow}>
              Выйти сейчас
            </SoftButton>
            {!flow.expired && (
              <SoftButton variant="primary" size="lg" loading={flow.sending} onPress={flow.sendAndLogout}>
                Отправить и выйти
              </SoftButton>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
