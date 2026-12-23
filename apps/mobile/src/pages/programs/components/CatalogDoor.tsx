import { router } from 'expo-router';
import { Library } from 'lucide-react-native';

import { useCatalog } from '@sportbot/api/entities/program';

import { useIsGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/kit/Icon';

import { DoorTicket } from './DoorTicket';

const Door = ({ count, meta }: { count?: number | null; meta: string }) => (
  <DoorTicket
    tone="blue"
    mark={count || <Icon as={Library} className="text-primary-foreground size-8" />}
    title="Готовые программы"
    meta={meta}
    onPress={() => router.push(ROUTES.PROGRAM_TEMPLATES)}
  />
);

const AccountDoor = () => {
  // Те же фильтры, что у каталога без выбора: запросы общие, и каталог откроется сразу
  const catalog = useCatalog({ scope: 'all', tagIds: [], search: '' });
  const count = catalog.data ? catalog.data.templates.length + catalog.data.users.length : null;
  return <Door count={count} meta="каталог с поиском и фильтрами" />;
};

// Каталог живёт на сервере: гостю дверь ведёт на «Нужен аккаунт», а запрос не уходит
export const CatalogDoor = () => (useIsGuest() ? <Door meta="нужен аккаунт" /> : <AccountDoor />);
