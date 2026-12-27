type QueueRow = { clientId: string; variantOfClientId: string | null };

/** Очередь программы: основные комплексы по порядку. Варианты в очереди не стоят — как на сервере */
export const queueClientIds = (ordered: QueueRow[]): string[] =>
  ordered.filter((c) => !c.variantOfClientId).map((c) => c.clientId);

/** Id основного комплекса для экрана (как variantOfId в ответе сервера); null — комплекс сам основной */
export const variantOfUiId = <R extends QueueRow>(
  ordered: R[],
  complex: QueueRow,
  uiIdOf: (row: R) => number,
): number | null => {
  const base = ordered.find((c) => c.clientId === complex.variantOfClientId);
  return base ? uiIdOf(base) : null;
};

/** Основной комплекс: у варианта — тот, к которому он привязан. Вариант засчитывается как основной */
export const baseClientIdOf = (ordered: QueueRow[], clientId: string | null | undefined): string | null =>
  ordered.find((c) => c.clientId === clientId)?.variantOfClientId ?? clientId ?? null;
