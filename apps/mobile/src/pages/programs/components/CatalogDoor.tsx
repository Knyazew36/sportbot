import { Library } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { useCatalog } from '@sportbot/api/entities/program';

import { useIsGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { PROGRAM_FORMS } from '@/shared/lib/plural-forms';
import { NavTile } from '@/shared/ui/kit/NavTile';

const Door = ({ summary }: { summary: string }) => (
  <NavTile icon={Library} to={ROUTES.PROGRAM_TEMPLATES} title="Готовые программы" summary={summary} className="grow" />
);

const AccountDoor = () => {
  // Те же фильтры, что у каталога без выбора: запросы общие, и каталог откроется сразу
  const catalog = useCatalog({ scope: 'all', tagIds: [], search: '' });
  const count = catalog.data ? catalog.data.templates.length + catalog.data.users.length : null;
  return <Door summary={count ? `${pluralize(count, PROGRAM_FORMS)}, поиск и фильтры` : 'каталог с поиском и фильтрами'} />;
};

// Общий каталог живёт на сервере: гостю видны только шаблоны из телефона, запрос не уходит
export const CatalogDoor = () => (useIsGuest() ? <Door summary="шаблоны тренировок" /> : <AccountDoor />);
