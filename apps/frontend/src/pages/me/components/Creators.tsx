import { CodeXmlIcon, StarIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { canPayStars } from '@/shared/miniapp'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'

// Команда и «спасибо» звёздами: это не настройки, поэтому отдельной группой после разделов.
// Звёзды есть только в Telegram — в MAX и браузере строки нет
export const Creators = () => (
  <RowGroup
    title='Создатели'
    className='mt-3'
  >
    <Row
      to={ROUTES.ME_DEVELOPER}
      icon={CodeXmlIcon}
      title='Разработчик'
      meta='KM Team, сделаем ваш проект'
    />
    {canPayStars() && (
      <Row
        to={ROUTES.ME_SUPPORT}
        icon={StarIcon}
        tone='gold'
        title='Сказать спасибо'
        meta='звёздами Telegram'
      />
    )}
  </RowGroup>
)
