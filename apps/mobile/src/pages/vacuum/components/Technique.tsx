import { View } from 'react-native';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Poster } from '@/shared/ui/kit/Typography';

import { TECHNIQUE_STEPS } from './technique-steps';

export const Technique = () => (
  <SoftSection title="Как делать" note="Натощак или через 2–3 часа после еды">
    <RowGroup>
      {TECHNIQUE_STEPS.map((step, i) => (
        <Row
          key={step.title}
          title={step.title}
          meta={step.text}
          className="items-start"
          lead={
            <View className="bg-sb-ink/6 size-7 items-center justify-center self-start rounded-full">
              <Poster size="xs" numeric>
                {String(i + 1)}
              </Poster>
            </View>
          }
        />
      ))}
    </RowGroup>
  </SoftSection>
);
