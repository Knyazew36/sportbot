import { Title } from './Typography'

// Буква в круге слева от строки: комплекс программы
export const LetterMark = ({ children }: { children: string }) => (
  <Title
    as='span'
    size='sm'
    className='bg-sb-ink/6 text-sb-ink flex size-10 shrink-0 items-center justify-center rounded-full'
  >
    {children}
  </Title>
)
