import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { stretchGuide } from '@sportbot/api/entities/catalog';
import { useCatalogStretch } from '@/shared/local/entities/catalog';
import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Text } from '@/shared/ui/kit/Typography';
import { CatalogGuide } from '@/widgets/catalog-guide/CatalogGuide';
import { StretchEditSheet } from '@/widgets/catalog/StretchEditSheet';

import { StretchFooter } from './components/StretchFooter';
import { StretchHero } from './components/StretchHero';

// Карточка растяжки (frontend-tz, 11.3): «Попробовать» запускает таймер удержания, как в заминке
const StretchPage = () => {
  const params = useLocalSearchParams<{ stretchId: string }>();
  const stretchId = Number(params.stretchId);
  const stretch = useCatalogStretch(stretchId);
  // 0 — таймер не запущен, 1 и 2 — сторона
  const [side, setSide] = useState<0 | 1 | 2>(0);
  const [editOpen, setEditOpen] = useState(false);
  const s = stretch.data;

  return (
    <Screen
      header={<SoftTopBar backTo={ROUTES.LIBRARY} />}
      footer={s ? <StretchFooter stretch={s} side={side} onSide={setSide} onEdit={() => setEditOpen(true)} /> : undefined}
      className="gap-6 pt-2"
    >
      <SoftQueryState query={stretch}>
        {(st) => (
          <>
            <StretchHero stretch={st} />
            <View className="px-gutter">
              <StatTiles
                items={[
                  { label: 'удержание', value: st.holdSeconds, unit: 'с' },
                  { label: 'стороны', value: st.perSide ? '× 2' : '—' },
                  { label: 'всего', value: st.holdSeconds * (st.perSide ? 2 : 1), unit: 'с' },
                ]}
              />
            </View>
            <CatalogGuide
              guide={stretchGuide(st)}
              title="Как делать"
              note={
                st.perSide && (
                  <Text size="sm" className="text-sb-ink/55">
                    На каждую сторону — время удваивается.
                  </Text>
                )
              }
            />
            <StretchEditSheet open={editOpen} onOpenChange={setEditOpen} stretch={st} />
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default StretchPage;
