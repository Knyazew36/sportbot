import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

import { SERVICES } from '../developer'

export const ServicesList = () => (
  <SoftSection title='Что можем сделать'>
    <RowGroup>
      {SERVICES.map(({ title, text, icon }) => (
        <Row
          key={title}
          icon={icon}
          title={title}
          meta={text}
        />
      ))}
    </RowGroup>
  </SoftSection>
)
