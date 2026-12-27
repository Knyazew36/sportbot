import { CirclePlayIcon, SearchIcon } from 'lucide-react'

import { SoftExternalLink } from '@/shared/ui/kit/SoftExternalLink'

type VideoLinkProps = {
  name: string
  /** Свой ролик записи; нет — ведём в поиск YouTube по названию */
  videoUrl?: string | null
}

// Ссылку на поиск не храним в базе: она собирается из названия и сразу есть у каждой записи,
// включая черновики. Конкретный ролик админ ставит в videoUrl, и он заменяет поиск
const searchUrl = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} техника выполнения`)}`

// Видео техники: свой ролик или поиск по названию на YouTube
export const VideoLink = ({ name, videoUrl }: VideoLinkProps) => {
  const Icon = videoUrl ? CirclePlayIcon : SearchIcon
  return (
    <SoftExternalLink
      href={videoUrl || searchUrl(name)}
      variant='tonal'
      size='sm'
      className='self-start'
    >
      <Icon aria-hidden />
      {videoUrl ? 'Видео техники' : 'Найти видео на YouTube'}
    </SoftExternalLink>
  )
}
