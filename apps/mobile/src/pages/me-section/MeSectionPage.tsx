import { View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { useSportUser } from '@sportbot/api/entities/sport-user';
import { useProfile } from '@/shared/local/entities/profile';

import { useIsGuest } from '@/shared/api';
import { findMeSection } from '@/shared/config/me-sections';
import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SectionHead } from '@/shared/ui/kit/SectionHead';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { AccountRequired } from '@/widgets/account-required/AccountRequired';

import { SECTION_ITEMS } from './sections';

// Экран раздела профиля — порт pages/me-section: «Назад» в меню и все пункты раздела подряд
const MeSectionPage = () => {
  const { section: slug } = useLocalSearchParams<{ section: string }>();
  const section = findMeSection(slug);
  const guest = useIsGuest();
  const all = section ? SECTION_ITEMS[section.slug] : [];
  const items = guest ? all.filter((item) => item.guest !== 'hide') : all;
  const profile = useProfile();
  const me = useSportUser({ enabled: !guest });

  // Старая или выдуманная ссылка — в меню профиля, а не на пустой экран
  if (!section || (section.adminOnly && !me.isLoading && !me.data?.isAdmin)) return <Redirect href={ROUTES.ME} />;

  // Пункт один — его заголовок заменяет шапка экрана
  const titled = items.length > 1;

  return (
    <Screen header={<SoftTopBar onBack={() => router.back()} title={section.title} />} className="gap-8 pt-3">
      <SoftQueryState query={profile}>
        {(p) =>
          items.map((item) => {
            const title = titled ? item.title : undefined;
            return (
              <View key={item.title}>
                {guest && typeof item.guest === 'object' ? (
                  <View className="gap-2.5">
                    {title ? <SectionHead title={title} /> : null}
                    <AccountRequired reason={item.guest.reason} />
                  </View>
                ) : (
                  item.render(p, title)
                )}
              </View>
            );
          })
        }
      </SoftQueryState>
    </Screen>
  );
};

export default MeSectionPage;
