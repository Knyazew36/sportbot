import type { CatalogRef } from '@sportbot/api/entities/catalog';
import { CycleTile } from '@/shared/ui/kit/CycleTile';
import { Grid } from '@/shared/ui/kit/Grid';

type MuscleRolesProps = {
  muscles: CatalogRef[];
  primary: number[];
  secondary: number[];
  onChange: (next: { primary: number[]; secondary: number[] }) => void;
};

const ROLE_LABEL = { PRIMARY: 'основная', SECONDARY: 'помогает' } as const;

// Роль мышцы одним нажатием по кругу — порт widgets/catalog/MuscleRoles.tsx: нет → основная → помогает → нет.
// Два отдельных списка по 16 мышц заняли бы два экрана
export const MuscleRoles = ({ muscles, primary, secondary, onChange }: MuscleRolesProps) => {
  const cycle = (id: number) => {
    if (primary.includes(id)) onChange({ primary: primary.filter((x) => x !== id), secondary: [...secondary, id] });
    else if (secondary.includes(id)) onChange({ primary, secondary: secondary.filter((x) => x !== id) });
    else onChange({ primary: [...primary, id], secondary });
  };

  return (
    <Grid items={muscles} columns={2} keyOf={(m) => m.id}>
      {(m) => {
        const role = primary.includes(m.id) ? 'PRIMARY' : secondary.includes(m.id) ? 'SECONDARY' : null;
        return (
          <CycleTile
            label={m.name}
            // Роль — второй строкой: в одну строку с ней длинное название мышцы обрезалось
            caption={role ? ROLE_LABEL[role] : undefined}
            state={role === 'PRIMARY' ? 'on' : role === 'SECONDARY' ? 'half' : 'off'}
            onPress={() => cycle(m.id)}
            accessibilityLabel={`${m.name}: ${role ? ROLE_LABEL[role] : 'не участвует'}`}
            className="grow"
          />
        );
      }}
    </Grid>
  );
};
