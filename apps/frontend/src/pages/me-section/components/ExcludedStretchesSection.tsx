import { useDeleteStretchExclusion, useStretchExclusions } from '@sportbot/api/entities/stretch-exclusion'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

// Растяжки, убранные кнопкой «Не предлагать» в заминке или справочнике: тут их возвращают
export const ExcludedStretchesSection = ({ title }: { title?: string }) => {
  const exclusions = useStretchExclusions()
  const restore = useDeleteStretchExclusion()

  return (
    <SoftSection
      title={title}
      note='Не попадут в заминку.'
    >
      {exclusions.data?.length ? (
        <RowGroup>
          {exclusions.data.map(e => (
            <CatalogRow
              key={e.stretchId}
              name={e.name}
              imageUrl={toAssetUrl(e.imageUrl) ?? null}
              meta={e.muscles}
              to={buildPath(ROUTES.STRETCH, { stretchId: e.stretchId })}
              trail={
                <SoftButton
                  variant='tonal'
                  size='sm'
                  disabled={restore.isPending}
                  onClick={() => restore.mutate(e.stretchId)}
                >
                  Вернуть
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      ) : (
        <Tile>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            Исключённых нет. Если растяжка не подходит, нажми «Не предлагать» в заминке.
          </Text>
        </Tile>
      )}
    </SoftSection>
  )
}
