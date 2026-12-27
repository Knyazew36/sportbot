export const LEGAL_DOCS = [
  { id: 'privacy', title: 'Политика данных' },
  { id: 'consent', title: 'Согласие' },
  { id: 'rules', title: 'Соглашение' },
] as const

export const legalUrl = (id: (typeof LEGAL_DOCS)[number]['id']) =>
  new URL(`/legal/${id}.html`, window.location.origin).href
