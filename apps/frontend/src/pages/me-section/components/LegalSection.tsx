import { FileTextIcon, ScrollTextIcon, ShieldCheckIcon } from 'lucide-react'

import { openExternalLink } from '@/shared/miniapp'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'

import { LEGAL_DOCS, legalUrl } from './legal-docs'

const ICONS = { privacy: ShieldCheckIcon, consent: FileTextIcon, rules: ScrollTextIcon }

// Документы — статичные страницы из public/legal: открываем их средствами мессенджера, в браузере — новой вкладкой
export const LegalSection = ({ title }: { title?: string }) => (
  <RowGroup title={title}>
    {LEGAL_DOCS.map(doc => (
      <Row
        key={doc.id}
        icon={ICONS[doc.id]}
        title={doc.title}
        onClick={() => {
          const url = legalUrl(doc.id)
          if (!openExternalLink(url)) window.open(url, '_blank', 'noopener')
        }}
      />
    ))}
  </RowGroup>
)
