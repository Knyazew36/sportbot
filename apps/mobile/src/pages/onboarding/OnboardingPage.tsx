import { useOnboarding } from '@/shared/local/entities/onboarding';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';

import { Wizard } from './components/Wizard';

// Первый запуск — порт pages/onboarding. Часовой пояс тут не спрашивается — Москва
const OnboardingPage = () => {
  const onboarding = useOnboarding();

  return <SoftQueryState query={onboarding}>{(state) => <Wizard state={state} />}</SoftQueryState>;
};

export default OnboardingPage;
