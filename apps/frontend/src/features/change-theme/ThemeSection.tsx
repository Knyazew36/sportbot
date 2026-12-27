import { useThemeChoice } from '@/shared/lib/hooks/use-messenger-theme'
import { usePaletteChoice } from '@/shared/lib/hooks/use-palette'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

import { PALETTE_SWATCH, PALETTES, THEME_OPTIONS } from './options'

// Оформление: расцветку подбирает пол (поле под именем), здесь её можно сменить вручную; тема от неё независима.
// По умолчанию синяя и как в мессенджере. Применяется сразу
export const ThemeSection = ({ title }: { title?: string }) => {
  const [palette, setPalette] = usePaletteChoice()
  const [choice, setChoice] = useThemeChoice()

  return (
    <SoftSection title={title}>
      <ChoiceGroup
        aria-label='Расцветка'
        columns={2}
      >
        {PALETTES.map(p => (
          <ChoiceTile
            key={p.value}
            title={p.label}
            lead={
              <span
                aria-hidden
                className={`size-10 shrink-0 rounded-full ${PALETTE_SWATCH[p.value]}`}
              />
            }
            selected={p.value === palette}
            onSelect={() => setPalette(p.value)}
          />
        ))}
      </ChoiceGroup>
      <SoftTabs
        ariaLabel='Тема'
        options={THEME_OPTIONS}
        value={choice}
        onValueChange={setChoice}
        stretch
      />
      <Text
        size='xs'
        className='text-sb-ink/55 px-2'
      >
        {choice === 'auto' ? 'Тема как в мессенджере' : 'Своя тема на этом устройстве — мессенджер её не меняет'}
      </Text>
    </SoftSection>
  )
}
