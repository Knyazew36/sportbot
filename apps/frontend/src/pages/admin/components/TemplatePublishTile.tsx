import { EyeIcon, EyeOffIcon } from 'lucide-react'

import { usePublishTemplate } from '@sportbot/api/entities/admin'
import type { Program } from '@sportbot/api/entities/program'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

// Виден ли шаблон в каталоге. Новый скрыт: недособранную программу пользователи не увидят
export const TemplatePublishTile = ({ template }: { template: Program }) => {
  const publish = usePublishTemplate()

  return (
    <Tile className='flex flex-col gap-3'>
      <Tag tone={template.isPublished ? 'accent' : 'neutral'}>{template.isPublished ? 'в каталоге' : 'скрыт'}</Tag>
      <Text
        size='sm'
        className='text-sb-ink/70'
      >
        {template.isPublished
          ? 'Шаблон видят все: каталог, онбординг, бот. Правки состава придут взявшим плашкой «Шаблон обновился».'
          : 'Шаблон видишь только ты. Собери состав и выстави теги, потом покажи его в каталоге.'}
      </Text>
      <SoftButton
        variant={template.isPublished ? 'tonal' : 'primary'}
        className='w-full'
        disabled={publish.isPending}
        onClick={() => publish.mutate({ id: template.id, isPublished: !template.isPublished })}
      >
        {template.isPublished ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        {template.isPublished ? 'Снять с публикации' : 'Показать в каталоге'}
      </SoftButton>
    </Tile>
  )
}
