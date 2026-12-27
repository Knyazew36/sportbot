import { Link } from 'react-router'

import { ROUTES } from '@/shared/config/paths'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Text, Title } from '@/shared/ui/kit/Typography'

const NotFoundPage = () => {
  return (
    <div className='flex min-h-svh flex-col items-center justify-center gap-6 p-4 text-center'>
      <Text as='span' size='2xs' className='text-smoke'>404</Text>
      <Title
        as='h1'
        size='xl'
      >
        Страница не найдена
      </Title>
      <Button
        asChild
        variant='secondary'
      >
        <Link to={ROUTES.HOME}>На главную</Link>
      </Button>
    </div>
  )
}

export default NotFoundPage
