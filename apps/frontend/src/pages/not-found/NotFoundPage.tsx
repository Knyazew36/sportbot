import { HouseIcon, SearchXIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'

const NotFoundPage = () => (
  <div className='bg-background mx-auto flex min-h-svh max-w-[440px] flex-col justify-center p-4'>
    <SoftEmpty
      icon={SearchXIcon}
      title='Страница не найдена'
      description='Ссылка устарела или в адресе опечатка.'
      action={
        <KeyLink
          to={ROUTES.HOME}
          icon={HouseIcon}
        >
          На главную
        </KeyLink>
      }
    />
  </div>
)

export default NotFoundPage
