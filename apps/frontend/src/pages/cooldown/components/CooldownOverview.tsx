import { pluralize } from '@front-cmdt/utils/pluralize'
import { PlusIcon } from 'lucide-react'

import { toAssetUrl } from '@/shared/api'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

import type { CooldownFlow } from '../model/use-cooldown-flow'
import { CooldownRoutines } from './CooldownRoutines'
import { CooldownAddSheet, CooldownDetailSheet } from './CooldownSheets'

// Обзор перед стартом: сколько минут и какие растяжки в основном блоке и «если есть время»
export const CooldownOverview = ({ flow }: { flow: CooldownFlow }) => {
  const { cooldown, back } = flow
  const blocks = [
    { title: 'Основной блок', list: cooldown.main },
    { title: 'Если есть время', list: cooldown.optional },
  ].filter(b => b.list.length)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={back}
          title='Заминка'
          subtitle={`~${cooldown.minutes} мин`}
        />
      }
      footer={
        <StickyFooter className='flex flex-col items-stretch gap-2'>
          <KeyButton flat
            tone='blue'
            onClick={() => flow.go(0)}
          >
            Начать
          </KeyButton>
          <SoftLink
            to={back}
            size='lg'
          >
            Пропустить
          </SoftLink>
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
            Растяжка на отработавшие мышцы
          </Text>
          <Poster
            as='h1'
            size='4xl'
            tone='primary'
            numeric
            className='normal-case'
          >
            ~{cooldown.minutes} мин
          </Poster>
        </HeroCard>
      </Rise>
      {blocks.map(block => (
        <SoftSection
          key={block.title}
          title={block.title}
          aside={pluralize(block.list.length, ['растяжка', 'растяжки', 'растяжек'])}
        >
          <RowGroup>
            {block.list.map(s => (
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
      ))}
      <Rise className='px-gutter'>
        <SoftButton
          variant='tonal'
          size='lg'
          className='w-full'
          onClick={() => flow.setAddOpen(true)}
        >
          <PlusIcon aria-hidden />
          Добавить растяжку
        </SoftButton>
      </Rise>
      <CooldownRoutines flow={flow} />
      <CooldownDetailSheet flow={flow} />
      <CooldownAddSheet flow={flow} />
    </Screen>
  )
}
