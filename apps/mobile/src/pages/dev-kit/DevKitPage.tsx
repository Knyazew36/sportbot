import { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Moon, Palette, Sun } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ROUTES } from '@/shared/config/routes';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { UndoBar } from '@/shared/ui/kit/UndoBar';

import { KitDays } from './components/KitDays';
import { KitForms } from './components/KitForms';
import { KitHero } from './components/KitHero';
import { KitKeys } from './components/KitKeys';
import { KitLists } from './components/KitLists';
import { KitSurfaces } from './components/KitSurfaces';
import { SECTIONS, type SectionKey } from './model/demo-data';

const BLOCKS: Record<SectionKey, () => React.ReactNode> = {
  keys: KitKeys,
  hero: KitHero,
  lists: KitLists,
  forms: KitForms,
  days: KitDays,
  surfaces: KitSurfaces,
};

const DevKitPage = () => {
  const params = useLocalSearchParams<{ tab?: string }>();
  const fromLink = SECTIONS.find((section) => section.value === params.tab)?.value;
  const [picked, setPicked] = useState<{ link?: string; value: SectionKey }>({ value: fromLink ?? 'keys' });
  // Повторный deep link в открытую витрину меняет раздел, свой выбор — тоже
  const tab = fromLink && picked.link !== params.tab ? fromLink : picked.value;
  const { scheme, palette, setChoice, setPalette } = useTheme();
  const insets = useSafeAreaInsets();
  const Block = BLOCKS[tab];

  return (
    <View className="bg-background flex-1">
      <Screen
        fullscreen
        header={
          <View className="gap-1 pb-2">
            <SoftTopBar
              title="Мягкая система"
              backTo={ROUTES.HOME}
              action={
                <>
                  <SoftButton
                    variant="tonal"
                    size="icon"
                    icon={scheme === 'dark' ? Sun : Moon}
                    accessibilityLabel="Светлая или тёмная"
                    onPress={() => setChoice(scheme === 'dark' ? 'light' : 'dark')}
                  />
                  <SoftButton
                    variant="tonal"
                    size="icon"
                    icon={Palette}
                    accessibilityLabel="Палитра"
                    onPress={() => setPalette(palette === 'rose' ? 'classic' : 'rose')}
                  />
                </>
              }
            />
            <SoftTabs
              className="mx-gutter"
              size="sm"
              value={tab}
              onValueChange={(value) => setPicked({ link: params.tab, value })}
              options={SECTIONS}
            />
          </View>
        }
      >
        <Block />
      </Screen>
      <UndoBar bottom={insets.bottom + 16} />
    </View>
  );
};

export default DevKitPage;
