import { router } from 'expo-router';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { useTemplateFromProgram } from '@sportbot/api/entities/admin';
// Программы с сервера, а не из базы телефона: шаблон копирует сервер по своему id
import { usePrograms } from '@sportbot/api/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';

// «Из моей программы»: свою рабочую программу копией в шаблон — скрытым, оригинал остаётся
export const FromProgramList = ({ onDone }: { onDone: () => void }) => {
  const programs = usePrograms();
  const fromProgram = useTemplateFromProgram();

  return (
    <SoftQueryState
      query={programs}
      className=""
      isEmpty={(list) => list.length === 0}
      empty={{
        title: 'Своих программ нет',
        description: 'Собери программу в «Программах» — потом её можно сделать шаблоном.',
      }}
    >
      {(list) => (
        <RowGroup>
          {list.map((p) => (
            <Row
              key={p.id}
              title={p.name}
              meta={pluralize(p.complexCount, WORKOUT_FORMS)}
              trail={
                <SoftButton
                  variant="tonal"
                  size="sm"
                  disabled={fromProgram.isPending}
                  onPress={() =>
                    fromProgram.mutate(p.id, {
                      onSuccess: (t) => {
                        onDone();
                        router.push(routeHref(ROUTES.ADMIN_TEMPLATE, { templateId: t.id }));
                      },
                    })
                  }
                >
                  В шаблон
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      )}
    </SoftQueryState>
  );
};
