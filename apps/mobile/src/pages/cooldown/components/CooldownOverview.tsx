import { View } from 'react-native';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { toAssetUrl } from '@/shared/api';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Rise } from '@/shared/ui/kit/Reveal';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

import type { CooldownFlow } from '../model/use-cooldown-flow';
import { CooldownHero } from './CooldownHero';
import { CooldownRoutines } from './CooldownRoutines';
import { CooldownAddSheet, CooldownDetailSheet } from './CooldownSheets';

// Обзор перед стартом: сколько минут и какие растяжки в основном блоке и «если есть время»
export const CooldownOverview = ({ flow }: { flow: CooldownFlow }) => {
  const { cooldown } = flow;
  const blocks = [
    { title: 'Основной блок', list: cooldown.main },
    { title: 'Если есть время', list: cooldown.optional },
  ].filter((b) => b.list.length);

  return (
    <Screen
      fullscreen
      header={<SoftTopBar onBack={() => router.replace(flow.back)} title="Заминка" subtitle={`~${cooldown.minutes} мин`} />}
      footer={
        <SoftStickyFooter>
          <KeyButton tone="blue" onPress={() => flow.go(0)}>
            Начать
          </KeyButton>
          <SoftButton size="lg" onPress={() => router.replace(flow.back)}>
            Пропустить
          </SoftButton>
        </SoftStickyFooter>
      }
      className="gap-6 pt-4"
    >
      <CooldownHero caption="Растяжка на отработавшие мышцы" value={`~${cooldown.minutes} мин`} />
      {blocks.map((block) => (
        <SoftSection key={block.title} title={block.title} aside={pluralize(block.list.length, STRETCH_FORMS)}>
          <RowGroup>
            {block.list.map((s) => (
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
      ))}
      <Rise>
        <View className="px-gutter">
          <SoftButton variant="tonal" size="lg" icon={Plus} onPress={() => flow.setAddOpen(true)}>
            Добавить растяжку
          </SoftButton>
        </View>
      </Rise>
      <CooldownRoutines flow={flow} />
      <CooldownDetailSheet flow={flow} />
      <CooldownAddSheet flow={flow} />
    </Screen>
  );
};
