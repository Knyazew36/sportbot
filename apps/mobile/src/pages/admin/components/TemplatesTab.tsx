import { useState } from 'react';
import { View } from 'react-native';
import { CopyPlus, Plus } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { useAdminTemplates, useReorderTemplates } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Tag } from '@/shared/ui/kit/Tag';
import { Text } from '@/shared/ui/kit/Typography';

import { moved } from '../lib/moved';
import { FromProgramList } from './FromProgramList';
import { NewTemplateForm } from './NewTemplateForm';
import { OrderButtons } from './OrderButtons';
import { ProgramTagsBlock } from './ProgramTagsBlock';

// Шаблоны программ: тот же редактор, что у программ пользователя, плюс описание (frontend-tz, 14.2).
// Порядок здесь — порядок каталога; скрытые пользователи не видят
export const TemplatesTab = () => {
  const templates = useAdminTemplates();
  const reorder = useReorderTemplates();
  // Какая шторка открыта: новый шаблон с нуля или из своей программы
  const [sheet, setSheet] = useState<'new' | 'from-program' | null>(null);
  const close = () => setSheet(null);

  return (
    <View className="px-gutter gap-3">
      <ProgramTagsBlock />
      <View className="mt-4 flex-row flex-wrap items-center justify-between gap-3">
        <Text size="xs" className="px-2 text-sb-ink/55">
          {`Шаблонов: ${templates.data?.length ?? '—'}`}
        </Text>
        <View className="flex-row gap-2">
          <SoftButton variant="tonal" size="sm" icon={CopyPlus} onPress={() => setSheet('from-program')}>
            Из моей
          </SoftButton>
          <SoftButton variant="primary" size="sm" icon={Plus} onPress={() => setSheet('new')}>
            Новый
          </SoftButton>
        </View>
      </View>
      <SoftQueryState
        query={templates}
        className=""
        isEmpty={(list) => list.length === 0}
        empty={{ title: 'Шаблонов нет', description: 'Создай первый и покажи его в каталоге.' }}
      >
        {(list) => (
          <RowGroup>
            {list.map((t, i) => (
              <Row
                key={t.id}
                to={routeHref(ROUTES.ADMIN_TEMPLATE, { templateId: t.id })}
                title={t.name}
                meta={[
                  t.tags.map((tag) => tag.name).join(', '),
                  t.complexes.map((c) => c.name).join(', ') || pluralize(t.complexes.length, WORKOUT_FORMS),
                ]
                  .filter(Boolean)
                  .join(' — ')}
                chevron
              >
                <View className="flex-row flex-wrap items-center gap-2">
                  <OrderButtons
                    label={t.name}
                    index={i}
                    count={list.length}
                    pending={reorder.isPending}
                    onMove={(shift) => reorder.mutate(moved(list.map((x) => x.id), i, shift))}
                  />
                  {!t.isPublished ? <Tag>скрыт</Tag> : null}
                </View>
              </Row>
            ))}
          </RowGroup>
        )}
      </SoftQueryState>

      <Sheet
        open={sheet === 'new'}
        onOpenChange={(open) => !open && close()}
        title="Новый шаблон"
        description="Появится скрытым — покажешь в каталоге, когда соберёшь."
      >
        {sheet === 'new' ? <NewTemplateForm onDone={close} /> : null}
      </Sheet>
      <Sheet
        fullHeight
        open={sheet === 'from-program'}
        onOpenChange={(open) => !open && close()}
        title="Шаблон из моей программы"
        description="Состав скопируется в скрытый шаблон, твоя программа останется как есть. Черновики упражнений в шаблон не попадут — сначала их должна одобрить модерация."
      >
        {sheet === 'from-program' ? <FromProgramList onDone={close} /> : null}
      </Sheet>
    </View>
  );
};
