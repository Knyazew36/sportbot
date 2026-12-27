import type { Profile } from '@sportbot/api/entities/profile'
import { useSportUser } from '@sportbot/api/entities/sport-user'
import { FeedbackButton } from '@/features/send-feedback/FeedbackButton'
import { ME_SECTIONS } from '@/shared/config/me-sections'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'

import { useSectionMeta } from '../model/use-section-meta'

// Разделы списком: каждый открывает экран со своими пунктами.
// На паузе строка тренировок синяя — это состояние, о котором стоит помнить
export const SectionList = ({ profile }: { profile: Profile }) => {
  const meta = useSectionMeta(profile)
  const paused = !!profile.pause && !profile.pause.expired
  const isAdmin = !!useSportUser().data?.isAdmin

  return (
    <>
      <FeedbackButton />
      <RowGroup>
        {ME_SECTIONS.filter(section => isAdmin || !section.adminOnly).map(({ slug, title, icon, to }) => (
          <Row
            key={slug}
            to={to ?? buildPath(ROUTES.ME_SECTION, { section: slug })}
            icon={icon}
            title={title}
            meta={meta[slug]}
            tone={slug === 'training' && paused ? 'accent' : 'default'}
          />
        ))}
      </RowGroup>
    </>
  )
}
