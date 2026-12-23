import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Notice } from '@/shared/ui/kit/Notice';
import { Rise } from '@/shared/ui/kit/Reveal';

import { deleteKeptCopy } from '@/features/guest-transfer/kept';

// Перенос прошёл, но сервер принял не всё: копия записей телефона лежит, пока человек её не уберёт
export const RejectedCopyCard = ({ copyId }: { copyId: string }) => (
  <Rise className="px-gutter">
    <Notice kicker="после переноса" description="Не все записи с телефона дошли до сервера. Их копия лежит на телефоне.">
      <Button block onPress={() => router.push(routeHref(ROUTES.ME_SECTION, { section: 'offline' }))}>
        Что не принято
      </Button>
      <ConfirmAction
        trigger={<Button variant="ghost" block />}
        title="Удалить копию?"
        description="Непринятые записи пропадут совсем. Вернуть их будет нельзя."
        confirmLabel="Удалить"
        onConfirm={() => deleteKeptCopy(copyId)}
      >
        Удалить копию
      </ConfirmAction>
    </Notice>
  </Rise>
);
