import { FileText, ScrollText, ShieldCheck } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';

// Ссылки на документы в разделе аккаунта
export const LegalLinks = () => (
  <RowGroup>
    <Row to={routeHref(ROUTES.LEGAL, { doc: 'privacy' })} icon={ShieldCheck} title="Политика данных" />
    <Row to={routeHref(ROUTES.LEGAL, { doc: 'consent' })} icon={FileText} title="Согласие" />
    <Row to={routeHref(ROUTES.LEGAL, { doc: 'rules' })} icon={ScrollText} title="Соглашение" />
  </RowGroup>
);
