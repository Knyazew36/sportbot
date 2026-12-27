import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { Text } from '@/shared/ui/kit/Typography'

type CatalogHeadingProps = {
  title: string
  aside: string
  action?: { label: string; onClick: () => void }
}

// Заголовок блока витрины: пояснение строкой ниже
export const CatalogHeading = ({ title, aside, action }: CatalogHeadingProps) => (
  <div className='flex flex-col gap-0.5'>
    <SectionHead
      title={title}
      action={action}
    />
    <Text
      size='xs'
      className='text-sb-ink/55 px-5'
    >
      {aside}
    </Text>
  </div>
)
