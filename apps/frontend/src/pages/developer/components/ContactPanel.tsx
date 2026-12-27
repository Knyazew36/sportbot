import { ArrowUpRightIcon, SendIcon } from 'lucide-react'

import { SoftExternalLink } from '@/shared/ui/kit/SoftExternalLink'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { KM_TEAM_URL, TELEGRAM_HANDLE, TELEGRAM_URL } from '../developer'

// Главное действие страницы — написать напрямую; сайт команды — для тех, кто хочет сначала посмотреть работы
export const ContactPanel = () => (
  <div className='px-gutter'>
    <Tile
      tone='accent'
      className='flex flex-col gap-3'
    >
      <div className='flex flex-col gap-1.5'>
        <Title
          as='h2'
          size='xl'
        >
          Есть идея или задача?
        </Title>
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          Напишите — предложим решение, сроки и бюджет.
        </Text>
      </div>
      <SoftExternalLink
        href={TELEGRAM_URL}
        variant='primary'
        size='lg'
      >
        <SendIcon aria-hidden />
        {TELEGRAM_HANDLE}
      </SoftExternalLink>
      <SoftExternalLink
        href={KM_TEAM_URL}
        variant='outline'
      >
        km-team.ru
        <ArrowUpRightIcon aria-hidden />
      </SoftExternalLink>
    </Tile>
  </div>
)
