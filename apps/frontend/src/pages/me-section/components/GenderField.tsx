import { GENDERS, paletteForGender, type Gender, type Profile, useUpdateProfile } from '@sportbot/api/entities/profile'
import { usePaletteChoice } from '@/shared/lib/hooks/use-palette'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { SoftFieldBox } from '@/shared/ui/kit/SoftField'

// Пол — данные о себе, поэтому рядом с именем, а не в оформлении.
// Заодно подбирает расцветку; вручную её меняют в «Оформлении»
export const GenderField = ({ profile }: { profile: Profile }) => {
  const [, setPalette] = usePaletteChoice()
  const update = useUpdateProfile()

  const changeGender = (gender: Gender) => {
    if (gender === profile.gender) return
    update.mutate({ gender }, { onSuccess: () => setPalette(paletteForGender(gender)) })
  }

  return (
    <SoftFieldBox label='Пол'>
      {/* Старые пользователи пол не выбирали — тогда ни один вариант не отмечен */}
      <ChoiceGroup
        aria-label='Пол'
        columns={2}
      >
        {GENDERS.map(g => (
          <ChoiceTile
            key={g.value}
            title={g.label}
            selected={g.value === profile.gender}
            onSelect={() => changeGender(g.value)}
          />
        ))}
      </ChoiceGroup>
    </SoftFieldBox>
  )
}
