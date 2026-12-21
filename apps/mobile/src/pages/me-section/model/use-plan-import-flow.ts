import { useState } from 'react';

import { type ProgramImportReport, useApplyProgramImport, useCheckProgramImport } from '@sportbot/api/entities/program';

import { useLocalDb } from '@/shared/db';
import { runSync } from '@/shared/sync';

// Импорт плана в два шага — порт pages/me-section/model/use-plan-import-flow.ts фронта: проверка показывает
// разницу, применение пишет именно тот текст, по которому она посчитана. План меняет сервер,
// поэтому нужна сеть, а новая программа приезжает на телефон синком
export const usePlanImportFlow = () => {
  const db = useLocalDb();
  const check = useCheckProgramImport();
  const apply = useApplyProgramImport();
  const [checked, setChecked] = useState<{ text: string; report: ProgramImportReport } | null>(null);
  const [done, setDone] = useState<ProgramImportReport | null>(null);

  return {
    report: checked?.report ?? null,
    done,
    checking: check.isPending,
    applying: apply.isPending,
    // Ошибку показывает общий тост — здесь её только гасим, чтобы не было необработанного отказа
    check: (text: string) =>
      check
        .mutateAsync(text)
        .then((report) => {
          setDone(null);
          setChecked({ text, report });
        })
        .catch(() => undefined),
    apply: () => {
      if (!checked) return;
      return apply
        .mutateAsync(checked.text)
        .then((report) => {
          setChecked(null);
          setDone(report);
          if (db) void runSync(db);
        })
        .catch(() => undefined);
    },
  };
};
