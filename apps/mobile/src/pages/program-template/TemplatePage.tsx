import { router, useLocalSearchParams } from 'expo-router';

import { type CatalogSource, SOURCE_PARAM, useTakeTemplate, useTemplates } from '@sportbot/api/entities/program';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { ProgramDetails } from '@/widgets/program-details/ProgramDetails';
import { TakeFooter } from '@/widgets/program-details/TakeFooter';

// Шаблон или программа пользователя целиком: что за тренировки внутри, прежде чем брать себе (frontend-tz, 10.2).
// Отдельного запроса нет — каталог приходит списком с составом, таб берём из параметров
const TemplatePage = () => {
  const params = useLocalSearchParams<{ templateId: string; source?: string }>();
  const templateId = Number(params.templateId);
  const source: CatalogSource = params[SOURCE_PARAM] === 'users' ? 'users' : 'templates';
  const users = source === 'users';
  const templates = useTemplates({ source });
  const take = useTakeTemplate();
  const template = templates.data?.find((t) => t.id === templateId);
  const back = routeHref(ROUTES.PROGRAM_TEMPLATES, { [SOURCE_PARAM]: users ? 'users' : undefined });

  return (
    <Screen
      fullscreen
      header={<SoftTopBar backTo={back} title={users ? 'Программа пользователя' : 'Шаблон'} />}
      footer={
        template ? (
          <TakeFooter
            program={template}
            pending={take.isPending}
            onTake={() =>
              take.mutate(template.id, {
                onSuccess: (copy) => router.push(routeHref(ROUTES.PROGRAM, { programId: copy.id })),
              })
            }
          />
        ) : undefined
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState
        query={templates}
        isEmpty={(list) => !list.some((t) => t.id === templateId)}
        empty={{
          title: users ? 'Программа не найдена' : 'Шаблон не найден',
          description: 'Возможно, его убрали из каталога.',
          action: <SoftButton onPress={() => router.replace(back)}>В каталог</SoftButton>,
        }}
      >
        {(list) => <ProgramDetails program={list.find((x) => x.id === templateId)!} />}
      </SoftQueryState>
    </Screen>
  );
};

export default TemplatePage;
