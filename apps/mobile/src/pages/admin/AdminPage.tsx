import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useAdminCounters } from '@sportbot/api/entities/admin';

import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { CatalogTab } from './components/CatalogTab';
import { ComplaintsTab } from './components/ComplaintsTab';
import { ImportTab } from './components/ImportTab';
import { ModerationTab } from './components/ModerationTab';
import { OverviewTab } from './components/OverviewTab';
import { ProgramReviewsTab } from './components/ProgramReviewsTab';
import { SettingsTab } from './components/SettingsTab';
import { TemplatesTab } from './components/TemplatesTab';
import { UsersTab } from './components/UsersTab';
import { adminTabs, TAB_VALUES } from './lib/tabs';

// Админка (frontend-tz, 14): таблицы — списками карточек. Видна только администратору
const AdminPage = () => {
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = TAB_VALUES.find((t) => t === params.tab) ?? 'overview';
  const counters = useAdminCounters();

  return (
    <Screen
      key={tab}
      fullscreen
      header={
        <View className="pb-1">
          <SoftTopBar backTo={ROUTES.ME} title="Админка" />
          <View className="px-gutter">
            <SoftTabs
              ariaLabel="Разделы админки"
              options={adminTabs(counters.data)}
              value={tab}
              onValueChange={(next) => router.setParams({ tab: next })}
            />
          </View>
        </View>
      }
      className="gap-4 pt-4"
    >
      {tab === 'overview' && <OverviewTab />}
      {tab === 'moderation' && <ModerationTab />}
      {tab === 'complaints' && <ComplaintsTab />}
      {tab === 'programs' && <ProgramReviewsTab />}
      {tab === 'catalog' && <CatalogTab />}
      {tab === 'templates' && <TemplatesTab />}
      {tab === 'users' && <UsersTab />}
      {tab === 'import' && <ImportTab />}
      {tab === 'settings' && <SettingsTab />}
    </Screen>
  );
};

export default AdminPage;
