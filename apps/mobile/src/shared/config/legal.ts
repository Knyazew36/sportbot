import source from './legal-docs.json';

// Тексты документов — в legal-docs.json: из него же scripts/build-legal.mjs собирает страницы для карточки RuStore.
// Оператора, почту и дату редакции заполняют там же, один раз
export type LegalDocId = keyof typeof source.docs;

export type LegalBlock = { heading?: string; text?: string; list?: string[] };

const fill = (value: string) => value.replace('{operator}', source.operator).replace('{email}', source.email);

export const findLegalDoc = (id: string | undefined): { title: string; date: string; blocks: LegalBlock[] } | undefined => {
  const doc = id && id in source.docs ? source.docs[id as LegalDocId] : undefined;
  if (!doc) return undefined;
  return {
    title: doc.title,
    date: source.date,
    blocks: (doc.blocks as LegalBlock[]).map((b) => ({
      heading: b.heading,
      text: b.text && fill(b.text),
      list: b.list?.map(fill),
    })),
  };
};
