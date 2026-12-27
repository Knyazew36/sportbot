import { LibraryIcon, PlusIcon } from 'lucide-react'

import { useState } from 'react'
import { useNavigate } from 'react-router'

import { complexLetter, useAddComplex } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type AddComplexTicketProps = {
  programId: number
  /** Сколько тренировок уже есть: новая получает следующую букву */
  count: number
}

// Последняя плитка очереди: новая тренировка — пустая в редакторе или копия из каталога программ
export const AddComplexTicket = ({ programId, count }: AddComplexTicketProps) => {
  const [open, setOpen] = useState(false)
  const add = useAddComplex()
  const navigate = useNavigate()

  const addBlank = () =>
    add.mutate(
      { programId, name: `Тренировка ${complexLetter(count)}` },
      {
        onSuccess: program => {
          const created = program.complexes.at(-1)
          if (created) navigate(buildPath(ROUTES.PROGRAM_COMPLEX, { programId, complexId: created.id }))
        },
      },
    )

  return (
    <>
      <Tile
        tone='outline'
        className='flex min-h-[148px] flex-col justify-between gap-3'
        onClick={() => setOpen(true)}
      >
        <PlusIcon
          className='text-sb-blue size-5.5'
          aria-hidden
        />
        <span className='flex flex-col gap-1'>
          <Title
            as='span'
            size='sm'
          >
            Новая тренировка
          </Title>
          <Text
            as='span'
            size='2xs'
            className='text-sb-ink/55'
          >
            Добавить
          </Text>
        </span>
      </Tile>
      <Sheet
        open={open}
        onOpenChange={setOpen}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Новая тренировка</SheetTitle>
            <SheetDescription>Встанет в конец очереди</SheetDescription>
          </SheetHeader>
          <SheetSection>
            <Text className='text-sb-ink/70 px-1'>
              Собери с нуля или возьми готовую: открой программу в каталоге, нажми на тренировку — «Скопировать к себе».
            </Text>
          </SheetSection>
          <SheetFooter>
            <SoftButton
              variant='primary'
              size='lg'
              className='w-full'
              disabled={add.isPending}
              onClick={addBlank}
            >
              <PlusIcon aria-hidden />
              Собрать с нуля
            </SoftButton>
            <SoftLink
              to={ROUTES.PROGRAM_TEMPLATES}
              size='lg'
              className='w-full'
            >
              <LibraryIcon aria-hidden />
              Из каталога программ
            </SoftLink>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}
