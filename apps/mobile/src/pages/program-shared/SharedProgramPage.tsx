import { router, useLocalSearchParams } from 'expo-router';

import { useSharedProgram, useTakeSharedProgram } from '@sportbot/api/entities/program';

import { getApiErrorStatus } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { ProgramDetails } from '@/widgets/program-details/ProgramDetails';
import { TakeFooter } from '@/widgets/program-details/TakeFooter';

// Ссылка ведёт сюда снаружи — «Назад» уводит к программам, а не в пустую историю
const toPrograms = () => router.dismissTo(ROUTES.PROGRAMS);

// Программа по ссылке «Поделиться»: открыть и взять себе может любой пользователь бота, не только друг
const SharedProgramPage = () => {
  const { token = '' } = useLocalSearchParams<{ token: string }>();
  const program = useSharedProgram(token);
  const take = useTakeSharedProgram();
  const gone = getApiErrorStatus(program.error) === 404;

  return (
    <Screen
      fullscreen
      header={<SoftTopBar onBack={toPrograms} title="Поделились программой" />}
      footer={
        program.data ? (
          <TakeFooter
            program={program.data}
            pending={take.isPending}
            onTake={() =>
              take.mutate(token, {
                onSuccess: (copy) => router.push(routeHref(ROUTES.PROGRAM, { programId: copy.id })),
              })
            }
          />
        ) : undefined
      }
      className="gap-6 pt-4"
    >
      {gone ? (
        <SoftEmpty title="Ссылка устарела" description="Эту программу удалили." className="mt-10" />
      ) : (
        <SoftQueryState query={program}>{(p) => <ProgramDetails program={p} shareToken={token} />}</SoftQueryState>
      )}
    </Screen>
  );
};

export default SharedProgramPage;
