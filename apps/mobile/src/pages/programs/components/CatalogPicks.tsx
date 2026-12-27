import { View } from 'react-native';

import { useTemplates } from '@sportbot/api/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { Rail } from '@/shared/ui/kit/Rail';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { TemplateTile } from '@/widgets/program-templates/TemplateTile';

import { CATALOG_PICKS } from '../model/constants';

// «Подобрать программу»: первые шаблоны каталога лентой. Уже взятые не показываем: они и так в «Моих программах»
export const CatalogPicks = ({ title }: { title: string }) => {
  const templates = useTemplates();
  const picks = templates.data?.filter((t) => t.takenProgramId == null).slice(0, CATALOG_PICKS) ?? [];
  if (!picks.length) return null;

  return (
    <View className="gap-3">
      <SectionHead title={title} action={{ label: 'Весь каталог', to: ROUTES.PROGRAM_TEMPLATES }} />
      <Rail>
        {picks.map((template) => (
          <TemplateTile key={template.id} template={template} />
        ))}
      </Rail>
    </View>
  );
};
