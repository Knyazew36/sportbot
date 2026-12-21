import { useState } from 'react'

import { type ProgramImportReport, useApplyProgramImport, useCheckProgramImport } from '@sportbot/api/entities/program'

// Импорт плана в два шага: проверка показывает разницу, применение пишет именно тот текст,
// по которому она посчитана, — даже если поле после проверки успели поправить
export const usePlanImportFlow = () => {
  const check = useCheckProgramImport()
  const apply = useApplyProgramImport()
  const [checked, setChecked] = useState<{ text: string; report: ProgramImportReport } | null>(null)
  const [done, setDone] = useState<ProgramImportReport | null>(null)

  return {
    report: checked?.report ?? null,
    done,
    checking: check.isPending,
    applying: apply.isPending,
    // Ошибку показывает общий тост — здесь её только гасим, чтобы не было необработанного отказа
    check: (text: string) =>
      check
        .mutateAsync(text)
        .then(report => {
          setDone(null)
          setChecked({ text, report })
        })
        .catch(() => undefined),
    apply: () => {
      if (!checked) return
      return apply
        .mutateAsync(checked.text)
        .then(report => {
          setChecked(null)
          setDone(report)
        })
        .catch(() => undefined)
    },
    reset: () => {
      setChecked(null)
      setDone(null)
    },
  }
}
