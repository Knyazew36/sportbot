import { useHealthImport } from './use-health-import';

/** Фоновый импорт с часов — один на приложение, внутри DbProvider */
export const HealthImporter = () => {
  useHealthImport();
  return null;
};
