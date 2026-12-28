import { router, useLocalSearchParams } from 'expo-router';

import { useAdminTemplate } from '@sportbot/api/entities/admin';
import { complexLetter, type Program } from '@sportbot/api/entities/program';

import { routeHref, routePath, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { ComplexEditor } from '@/widgets/program-editor/ComplexEditor';

import { useTemplateComplexActions } from './model/use-template-complex-actions';

// Комплекс шаблона на отдельном экране — как у программ пользователя (frontend-tz, 14.2)
const AdminTemplateComplexPage = () => {
  const params = useLocalSearchParams<{ templateId: string; complexId: string }>();
  const templateId = Number(params.templateId);
  const complexId = Number(params.complexId);
  const template = useAdminTemplate(templateId);
  const back = () => router.dismissTo(routeHref(ROUTES.ADMIN_TEMPLATE, { templateId }));
  const { view, actions } = useTemplateComplexActions(templateId, complexId, back);
  const index = template.data?.complexes.findIndex((c) => c.id === complexId) ?? -1;
  const pick = (p: Program) => {
    const complex = p.complexes.find((c) => c.id === complexId);
    return complex && view(complex);
  };

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={back}
          title={template.data?.complexes[index]?.name ?? 'Тренировка'}
          subtitle={index >= 0 ? `тренировка ${complexLetter(index)}, ${template.data?.name}` : undefined}
          action={
            <SoftButton variant="success" size="sm" onPress={back}>
              Готово
            </SoftButton>
          }
        />
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState
        query={template}
        isEmpty={(p) => !pick(p)}
        empty={{ title: 'Тренировки нет', description: 'Её уже удалили. Вернись в программу.' }}
      >
        {(p) => {
          const complex = pick(p);
          return (
            complex && (
              <ComplexEditor
                complex={complex}
                actions={actions(complex)}
                addExerciseTo={routePath(ROUTES.ADMIN_TEMPLATE_ADD_EXERCISE, { templateId, complexId })}
              />
            )
          );
        }}
      </SoftQueryState>
    </Screen>
  );
};

export default AdminTemplateComplexPage;
