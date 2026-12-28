import { useState } from 'react';
import { File } from 'expo-file-system';

import { useImportApply, useImportCheck } from '@sportbot/api/entities/admin';

// Android-провайдеры отдают .json то как octet-stream, то как текст; сам файл проверяет сервер
const MIME_TYPES = ['application/json', 'application/octet-stream', 'text/plain'];

/** Импорт в два шага: выбор файла сразу запускает проверку, применение шлёт тот же файл */
export const useImportFlow = () => {
  const [file, setFile] = useState<{ uri: string; name: string; type: string } | null>(null);
  const check = useImportCheck();
  const apply = useImportApply();
  // FormData в RN принимает объект с uri вместо File
  const asFile = (value: NonNullable<typeof file>) => value as unknown as globalThis.File;

  const pick = async () => {
    const picked = await File.pickFileAsync({ mimeTypes: MIME_TYPES });
    if (picked.canceled) return;
    const next = { uri: picked.result.uri, name: picked.result.name, type: 'application/json' };
    setFile(next);
    apply.reset();
    check.reset();
    check.mutate(asFile(next));
  };

  return {
    fileName: file?.name ?? null,
    checked: file ? check.data : undefined,
    applied: apply.data,
    checking: check.isPending,
    applying: apply.isPending,
    pick,
    apply: () => file && apply.mutate(asFile(file)),
  };
};
