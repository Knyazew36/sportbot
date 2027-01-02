import { RowGroup, Row } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Poster } from '@/shared/ui/kit/Typography'

import { TECHNIQUE_STEPS } from './technique-steps'

export const Technique = () => (
  <SoftSection
    title='Как делать'
    note='Натощак или через 2–3 часа после еды'
  >
    <RowGroup>
      {TECHNIQUE_STEPS.map((step, i) => (
        <Row
          key={step.title}
          title={step.title}
          meta={step.text}
          className='items-start'
          lead={
            <span className='bg-sb-ink/6 flex size-7 items-center justify-center self-start rounded-full'>
              <Poster
                as='span'
                size='xs'
                numeric
              >
                {i + 1}
              </Poster>
            </span>
          }
        />
      ))}
    </RowGroup>
  </SoftSection>
)
