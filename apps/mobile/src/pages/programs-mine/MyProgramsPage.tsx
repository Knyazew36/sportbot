import { pluralize } from '@front-cmdt/utils/pluralize';

import { usePrograms } from '@/shared/local/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { PROGRAM_FORMS } from '@/shared/lib/plural-forms';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { MyPrograms } from './components/MyPrograms';

// Все свои программы, активная первой: отсюда программу меняют, смотрят и удаляют
const MyProgramsPage = () => {
  const programs = usePrograms();

  return (
    <Screen
      refreshable
      fullscreen
      header={
        <SoftTopBar
          backTo={ROUTES.PROGRAMS}
          title="Мои программы"
          subtitle={programs.data ? pluralize(programs.data.length, PROGRAM_FORMS) : undefined}
        />
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState
        query={programs}
        isEmpty={(list) => list.length === 0}
        empty={{ title: 'Программ пока нет', description: 'Подбери готовую в каталоге или собери свою.' }}
      >
        {(list) => <MyPrograms programs={[...list].sort((a, b) => Number(b.active) - Number(a.active))} deletable />}
      </SoftQueryState>
    </Screen>
  );
};

export default MyProgramsPage;
