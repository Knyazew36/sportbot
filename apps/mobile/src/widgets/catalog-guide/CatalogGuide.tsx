import type { ReactNode } from 'react';

import type { Guide } from '@sportbot/api/entities/catalog/lib';

import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftMistakeList, SoftStepList } from '@/shared/ui/kit/SoftStepList';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

type CatalogGuideProps = {
  guide: Guide;
  /** Заголовок блока шагов: «Техника» у упражнения, «Как делать» у растяжки */
  title: string;
  /** Пояснение под шагами */
  note?: ReactNode;
};

// Инструкция из справочника: описание, шаги и типичные ошибки — порт widgets/catalog-guide/CatalogGuide.tsx.
// Пустые блоки не показываются
export const CatalogGuide = ({ guide, title, note }: CatalogGuideProps) => (
  <>
    {(guide.description || guide.steps.length > 0) && (
      <SoftSection title={title}>
        <Tile className="gap-3">
          {guide.description ? <Text className="leading-relaxed">{guide.description}</Text> : null}
          {guide.steps.length > 0 && <SoftStepList items={guide.steps} />}
          {note}
        </Tile>
      </SoftSection>
    )}
    {guide.mistakes.length > 0 && (
      <SoftSection title="Типичные ошибки">
        <Tile>
          <SoftMistakeList items={guide.mistakes} />
        </Tile>
      </SoftSection>
    )}
  </>
);
