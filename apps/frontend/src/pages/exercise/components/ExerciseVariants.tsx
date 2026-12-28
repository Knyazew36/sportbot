import { ChevronRightIcon } from 'lucide-react'

import type { CatalogExercise } from '@sportbot/api/entities/catalog'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// То же движение с другим хватом или углом. Карточка у каждого своя, и статистика тоже
export const ExerciseVariants = ({ variants }: { variants: CatalogExercise['variants'] }) =>
  variants.length > 0 ? (
    <SoftSection title='Варианты'>
      {variants.map(v => (
        <SoftLink
          key={v.id}
          to={buildPath(ROUTES.EXERCISE, { exerciseId: v.id })}
          variant='tonal'
          size='lg'
        >
          <ChevronRightIcon aria-hidden />
          {v.name}
        </SoftLink>
      ))}
    </SoftSection>
  ) : null
