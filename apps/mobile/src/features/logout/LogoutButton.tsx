import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/kit/AlertDialog';
import { Button } from '@/shared/ui/kit/Button';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';

import { pendingText } from './pending-text';
import { useLogout } from './use-logout';

// Выход: токен стёрт — гвард уводит на приветствие, кеш чистится по событию сессии (shared/api/query-client).
// Неотправленные правки лежат в базе этого аккаунта на телефоне и уйдут после входа им же —
// предупреждаем и даём отправить до выхода
export const LogoutButton = () => {
  const flow = useLogout();

  return (
    <ScreenSection>
      <Button variant="outline" block onPress={flow.request}>
        Выйти
      </Button>
      {/* absolute — пустой корень диалога не должен добавлять отступ под кнопкой */}
      <AlertDialog open={flow.asking} onOpenChange={flow.setAsking} className="absolute">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Выйти из аккаунта?</AlertDialogTitle>
            <AlertDialogDescription>{pendingText(flow.pending, flow.expired)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="ghost" block onPress={() => flow.setAsking(false)}>
              Отмена
            </Button>
            <Button variant="outline" block disabled={flow.sending} onPress={flow.logoutNow}>
              Выйти сейчас
            </Button>
            {!flow.expired && (
              <Button block loading={flow.sending} onPress={flow.sendAndLogout}>
                Отправить и выйти
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScreenSection>
  );
};
