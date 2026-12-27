import { pluralize } from '@front-cmdt/utils/pluralize'
import { ArrowRightIcon, CheckIcon } from 'lucide-react'

import { toAssetUrl } from '@/shared/api'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

import type { CooldownFlow } from '../model/use-cooldown-flow'
import { CooldownAdd } from './CooldownAdd'
import { CooldownDetailSheet } from './CooldownSheets'

// Развилка после основного блока и в самом конце: продолжить, добавить ещё или закончить (frontend-tz, 9.1)
export const CooldownMore = ({ flow }: { flow: CooldownFlow }) => {
  const { cooldown, done, remaining, remainingMinutes } = flow
  const hasMore = remaining.length > 0
  // Из списка можно перепрыгнуть вперёд: тогда «основной блок пройден» было бы неправдой
  const mainLeft = cooldown.main.some(s => !done.has(s.id))

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={flow.back}
          onBack={flow.leave}
          title='Заминка'
          subtitle={mainLeft ? 'есть пропущенные' : hasMore ? 'основной блок пройден' : 'все растяжки пройдены'}
        />
      }
      footer={
        <StickyFooter className='flex flex-col items-stretch gap-2'>
          {hasMore ? (
            <>
              <KeyButton flat
                tone='blue'
                icon={ArrowRightIcon}
                onClick={flow.resume}
              >
                Продолжить
              </KeyButton>
              <SoftButton
                size='lg'
                onClick={flow.finish}
              >
                Завершить
              </SoftButton>
            </>
          ) : (
            <KeyButton flat
              tone='blue'
              icon={CheckIcon}
              onClick={flow.finish}
            >
              Завершить
            </KeyButton>
          )}
        </StickyFooter>
      }
      className='gap-6 pt-4'
    >
      <Rise className='px-gutter'>
        <HeroCard
          tone='calm'
          className='gap-2'
        >
          <Text
            size='sm'
            tone='muted'
          >
            {hasMore ? 'Есть время ещё' : 'Заминка пройдена'}
          </Text>
          <Poster
            as='h1'
            size='4xl'
            tone='primary'
            numeric
            className='normal-case'
          >
            {hasMore ? `на ~${remainingMinutes} мин?` : 'Ещё?'}
          </Poster>
        </HeroCard>
      </Rise>
      {hasMore && (
        <SoftSection
          title='Дальше'
          aside={pluralize(remaining.length, ['растяжка', 'растяжки', 'растяжек'])}
        >
          <RowGroup>
            {remaining.map(s => (
              <CatalogRow
                key={s.id}
                name={s.name}
                imageUrl={toAssetUrl(s.imageUrl) ?? null}
                meta={`${s.muscles}, ${s.holdSeconds} с${s.perSide ? ' × 2' : ''}`}
                onClick={() => flow.open(s)}
              />
            ))}
          </RowGroup>
        </SoftSection>
      )}
      <SoftSection title='Добавить растяжку'>
        <CooldownAdd flow={flow} />
      </SoftSection>
      <CooldownDetailSheet flow={flow} />
    </Screen>
  )
}
