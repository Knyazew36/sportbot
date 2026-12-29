import { useSearchParams } from 'react-router'

import { useAdminCounters } from '@sportbot/api/entities/admin'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

import { CatalogTab } from './components/CatalogTab'
import { ComplaintsTab } from './components/ComplaintsTab'
import { ImportTab } from './components/ImportTab'
import { ModerationTab } from './components/ModerationTab'
import { NewsTab } from './components/NewsTab'
import { OverviewTab } from './components/OverviewTab'
import { ProgramReviewsTab } from './components/ProgramReviewsTab'
import { SettingsTab } from './components/SettingsTab'
import { TemplatesTab } from './components/TemplatesTab'
import { UsersTab } from './components/UsersTab'
import { adminTabs, TAB_VALUES } from './lib/tabs'

// Админка (frontend-tz, 14): мобильная раскладка, таблицы — списками карточек. Видна только администратору
const AdminPage = () => {
  const [params, setParams] = useSearchParams()
  const tab = TAB_VALUES.find(t => t === params.get('tab')) ?? 'overview'
  const counters = useAdminCounters()

  return (
    <Screen
      key={tab}
      header={
        <div className='px-gutter pt-4'>
          <SoftTabs
            ariaLabel='Разделы админки'
            options={adminTabs(counters.data)}
            value={tab}
            onValueChange={next => setParams({ tab: next }, { replace: true })}
          />
        </div>
      }
      className='gap-4 pt-4'
    >
      {tab === 'overview' && <OverviewTab />}
      {tab === 'moderation' && <ModerationTab />}
      {tab === 'complaints' && <ComplaintsTab />}
      {tab === 'programs' && <ProgramReviewsTab />}
      {tab === 'catalog' && <CatalogTab />}
      {tab === 'templates' && <TemplatesTab />}
      {tab === 'users' && <UsersTab />}
      {tab === 'news' && <NewsTab />}
      {tab === 'import' && <ImportTab />}
      {tab === 'settings' && <SettingsTab />}
    </Screen>
  )
}

export default AdminPage
