import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

import { SERVICES } from '../model/developer';
import { SERVICE_ICONS } from './service-icons';

export const ServicesList = () => (
  <SoftSection title="Что можем сделать">
    <RowGroup>
      {SERVICES.map(({ title, text }, i) => (
        <Row key={title} icon={SERVICE_ICONS[i]} title={title} meta={text} />
      ))}
    </RowGroup>
  </SoftSection>
);
