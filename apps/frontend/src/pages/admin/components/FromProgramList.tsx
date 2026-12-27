import { useNavigate } from 'react-router'

import { useTemplateFromProgram } from '@sportbot/api/entities/admin'
import { usePrograms } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

import { COMPLEX_FORMS } from '../lib/complex-forms'

// «Из моей программы»: свою рабочую программу копией в шаблон — скрытым, оригинал остаётся
export const FromProgramList = () => {
  const programs = usePrograms()
  const fromProgram = useTemplateFromProgram()
  const navigate = useNavigate()

  return (
    <QueryScreen
      query={programs}
      className='mx-gutter pb-6'
      isEmpty={list => list.length === 0}
      empty={{
        title: 'Своих программ нет',
        description: 'Собери программу в «Программах» — потом её можно сделать шаблоном.',
      }}
    >
      {list => (
        <RowGroup>
          {list.map(p => (
            <Row
              key={p.id}
              title={p.name}
              meta={pluralize(p.complexCount, COMPLEX_FORMS)}
              trail={
                <SoftButton
                  variant='tonal'
                  size='sm'
                  className='h-11'
                  disabled={fromProgram.isPending}
                  onClick={() =>
                    void fromProgram
                      .mutateAsync(p.id)
                      .then(t => navigate(buildPath(ROUTES.ADMIN_TEMPLATE, { templateId: t.id })))
                  }
                >
                  В шаблон
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      )}
    </QueryScreen>
  )
}
