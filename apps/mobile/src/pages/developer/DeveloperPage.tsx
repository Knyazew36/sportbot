import { router } from 'expo-router';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { ContactPanel } from './components/ContactPanel';
import { DeveloperHero } from './components/DeveloperHero';
import { ServicesList } from './components/ServicesList';

// Страница команды из профиля — порт pages/developer: кто сделал приложение и как заказать своё
const DeveloperPage = () => (
  <Screen header={<SoftTopBar title="Разработчик" onBack={() => router.back()} />} className="gap-8 pt-3 pb-10">
    <DeveloperHero />
    <ServicesList />
    <ContactPanel />
  </Screen>
);

export default DeveloperPage;
