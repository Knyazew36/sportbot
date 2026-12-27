import { ROUTES } from '@/shared/config/paths'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ContactPanel } from './components/ContactPanel'
import { DeveloperHero } from './components/DeveloperHero'
import { ServicesList } from './components/ServicesList'

// Страница команды из профиля: кто сделал приложение и как заказать своё
const DeveloperPage = () => (
  <Screen
    header={
      <SoftTopBar
        sticky
        backTo={ROUTES.ME}
        title='Разработчик'
      />
    }
    className='pt-3'
  >
    <DeveloperHero />
    <ServicesList />
    <ContactPanel />
  </Screen>
)

export default DeveloperPage
