import { SearchIcon, XIcon } from 'lucide-react'

import { useEffect, useRef } from 'react'

import { useScreenChrome } from './screen-chrome'
import { SoftButton } from './SoftButton'
import { SoftInput } from './SoftField'

type SearchFieldProps = {
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  className?: string
}

// Поиск по названию: лупа слева, крестик очистки справа, когда что-то введено. Пока поле в фокусе, нижнее меню спрятано
export const SearchField = ({ value, onValueChange, placeholder = 'Название', className }: SearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const { setSearchFocused } = useScreenChrome()

  // Ушли с экрана с открытой клавиатурой — blur не придёт, меню вернём сами
  useEffect(() => () => setSearchFocused(false), [setSearchFocused])

  return (
    // Обёртка держит отступы вызывающего: на самом поле они растянули бы заливку
    <div className={className}>
      <SoftInput
        ref={inputRef}
        type='search'
        value={value}
        onChange={e => onValueChange(e.target.value)}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        placeholder={placeholder}
        aria-label={placeholder}
        // Обводку фокуса рисует всё поле: своя тень у инпута внутри была бы прямоугольной
        className='h-12 [&_input]:shadow-none!'
        lead={<SearchIcon aria-hidden />}
        trail={
          value && (
            <SoftButton
              variant='ghost'
              size='icon-sm'
              // Фокус остаётся в поле: иначе меню мигнёт, а клавиатура закроется
              onMouseDown={e => e.preventDefault()}
              onClick={() => {
                onValueChange('')
                inputRef.current?.focus()
              }}
              aria-label='Очистить поиск'
            >
              <XIcon aria-hidden />
            </SoftButton>
          )
        }
      />
    </div>
  )
}
