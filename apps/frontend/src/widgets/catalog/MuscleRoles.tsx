import type { CatalogRef } from '@sportbot/api/entities/catalog'
import { CycleTile } from '@/shared/ui/kit/CycleTile'

type MuscleRolesProps = {
  muscles: CatalogRef[]
  primary: number[]
  secondary: number[]
  onChange: (next: { primary: number[]; secondary: number[] }) => void
}

// Роль мышцы одним нажатием по кругу: нет → основная → вспомогательная → нет.
// Два отдельных списка по 16 мышц заняли бы два экрана
export const MuscleRoles = ({ muscles, primary, secondary, onChange }: MuscleRolesProps) => {
  const cycle = (id: number) => {
    if (primary.includes(id)) onChange({ primary: primary.filter(x => x !== id), secondary: [...secondary, id] })
    else if (secondary.includes(id)) onChange({ primary, secondary: secondary.filter(x => x !== id) })
    else onChange({ primary: [...primary, id], secondary })
  }

  return (
    <div className='grid grid-cols-2 gap-2'>
      {muscles.map(m => {
        const role = primary.includes(m.id) ? 'PRIMARY' : secondary.includes(m.id) ? 'SECONDARY' : null
        return (
          <CycleTile
            key={m.id}
            label={m.name}
            // Роль — второй строкой: в одну строку с ней длинное название мышцы обрезалось
            caption={role === 'PRIMARY' ? 'основная' : role === 'SECONDARY' ? 'помогает' : undefined}
            state={role === 'PRIMARY' ? 'on' : role === 'SECONDARY' ? 'half' : 'off'}
            onClick={() => cycle(m.id)}
            aria-label={`${m.name}: ${role === 'PRIMARY' ? 'основная' : role === 'SECONDARY' ? 'помогает' : 'не участвует'}`}
          />
        )
      })}
    </div>
  )
}
