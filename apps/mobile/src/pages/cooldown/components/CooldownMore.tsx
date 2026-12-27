import { ArrowRight, Check } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { toAssetUrl } from '@/shared/api';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

import type { CooldownFlow } from '../model/use-cooldown-flow';
import { CooldownAdd } from './CooldownAdd';
import { CooldownHero } from './CooldownHero';
import { CooldownDetailSheet } from './CooldownSheets';

// Развилка после основного блока и в самом конце: продолжить, добавить ещё или закончить
export const CooldownMore = ({ flow }: { flow: CooldownFlow }) => {
  const { cooldown, done, remaining, remainingMinutes } = flow;
  const hasMore = remaining.length > 0;
  // Из списка можно перепрыгнуть вперёд: тогда «основной блок пройден» было бы неправдой
  const mainLeft = cooldown.main.some((s) => !done.has(s.id));

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={flow.finish}
          title="Заминка"
          subtitle={mainLeft ? 'есть пропущенные' : hasMore ? 'основной блок пройден' : 'все растяжки пройдены'}
        />
      }
      footer={
        <SoftStickyFooter>
          {hasMore ? (
            <>
              <KeyButton tone="blue" icon={ArrowRight} onPress={flow.resume}>
                Продолжить
              </KeyButton>
              <SoftButton size="lg" onPress={flow.finish}>
                Завершить
              </SoftButton>
            </>
          ) : (
            <KeyButton tone="blue" icon={Check} onPress={flow.finish}>
              Завершить
            </KeyButton>
          )}
        </SoftStickyFooter>
      }
      className="gap-6 pt-4"
    >
      <CooldownHero
        caption={hasMore ? 'Есть время ещё' : 'Заминка пройдена'}
        value={hasMore ? `на ~${remainingMinutes} мин?` : 'Ещё?'}
      />
      {hasMore && (
        <SoftSection title="Дальше" aside={pluralize(remaining.length, STRETCH_FORMS)}>
          <RowGroup>
            {remaining.map((s) => (
              <CatalogRow
                key={s.id}
                name={s.name}
                imageUrl={toAssetUrl(s.imageUrl) ?? null}
                meta={`${s.muscles}, ${s.holdSeconds} с${s.perSide ? ' × 2' : ''}`}
                onPress={() => flow.open(s)}
              />
            ))}
          </RowGroup>
        </SoftSection>
      )}
      <SoftSection title="Добавить растяжку">
        <CooldownAdd flow={flow} />
      </SoftSection>
      <CooldownDetailSheet flow={flow} />
    </Screen>
  );
};
