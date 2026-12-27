import { ClapperboardIcon } from 'lucide-react'

import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

// В самом низу: сначала само упражнение, плашка — для тех, кто его снимает
export const OwnVideoSection = ({ onOpen }: { onOpen: () => void }) => (
  <section className='flex flex-col gap-3'>
    <SectionHead title='Своё видео' />
    <div className='px-gutter'>
      <Tile className='flex flex-col items-start gap-3'>
        <Text className='text-sb-ink/70'>Снимаешь это упражнение? Наложи на ролик плашку с названием и планом.</Text>
        <SoftButton
          variant='tonal'
          size='sm'
          onClick={onOpen}
        >
          <ClapperboardIcon aria-hidden />
          Плашка для вашего видео
        </SoftButton>
      </Tile>
    </div>
  </section>
)
