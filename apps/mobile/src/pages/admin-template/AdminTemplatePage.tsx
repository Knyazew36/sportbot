import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import {
  useAddTemplateComplex,
  useAdminTemplate,
  useDeleteTemplate,
  useReorderTemplateComplexes,
} from '@sportbot/api/entities/admin';
import type { Program } from '@sportbot/api/entities/program';

import { routeHref, routePath, ROUTES } from '@/shared/config/routes';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { arrangeBy } from '@/widgets/program-editor/arrange';
import { type ComplexListActions, ProgramComplexList } from '@/widgets/program-editor/ProgramComplexList';

import { TemplateMetaForm } from './components/TemplateMetaForm';
import { TemplatePublishTile } from './components/TemplatePublishTile';

const toTemplates = () => routeHref(ROUTES.ADMIN, { tab: 'templates' });
const leave = () => {
  if (router.canGoBack()) router.back();
  else router.replace(toTemplates());
};

// Пока перестановка сохраняется, показываем новый порядок, а не старый
const useTemplateActions = (templateId: number) => {
  const addComplex = useAddTemplateComplex();
  const reorderComplexes = useReorderTemplateComplexes();

  const actions: ComplexListActions = {
    addComplex: (name) => addComplex.mutateAsync({ templateId, name }),
    reorderComplexes: (ids) => reorderComplexes.mutate({ templateId, ids }),
  };

  const arrange = (template: Program) =>
    arrangeBy(template.complexes, reorderComplexes.isPending ? reorderComplexes.variables.ids : undefined);

  return { actions, arrange, adding: addComplex.isPending };
};

// Редактор шаблона: тот же, что у программ пользователя, плюс описание (frontend-tz, 14.2)
const AdminTemplatePage = () => {
  const templateId = Number(useLocalSearchParams<{ templateId: string }>().templateId);
  const template = useAdminTemplate(templateId);
  const remove = useDeleteTemplate();
  const { actions, arrange, adding } = useTemplateActions(templateId);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={leave}
          title={template.data?.name ?? 'Шаблон'}
          subtitle={
            template.data ? `шаблон, ${pluralize(template.data.complexes.length, WORKOUT_FORMS)}` : 'шаблон'
          }
          action={
            <SoftButton variant="success" size="sm" onPress={leave}>
              Готово
            </SoftButton>
          }
        />
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState query={template}>
        {(t) => (
          <>
            <View className="px-gutter gap-4">
              <TemplatePublishTile template={t} />
              <TemplateMetaForm template={t} />
            </View>

            <ProgramComplexList
              complexes={arrange(t)}
              actions={actions}
              adding={adding}
              complexTo={(complexId) => routePath(ROUTES.ADMIN_TEMPLATE_COMPLEX, { templateId: t.id, complexId })}
            />

            <View className="px-gutter">
              <ConfirmAction
                trigger={<SoftButton variant="danger" icon={Trash2} />}
                title="Удалить шаблон?"
                description="Удалить можно только шаблон, который ещё никто не взял. Взятый — сними с публикации."
                confirmLabel="Удалить"
                onConfirm={() => remove.mutateAsync(t.id).then(leave)}
              >
                Удалить шаблон
              </ConfirmAction>
            </View>
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default AdminTemplatePage;
