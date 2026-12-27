import GuestTemplatesPage from '@/pages/program-templates/GuestTemplatesPage';
import TemplatesPage from '@/pages/program-templates/TemplatesPage';
import { useIsGuest } from '@/shared/api';

export default function Route() {
  return useIsGuest() ? <GuestTemplatesPage /> : <TemplatesPage />;
}
