import { requireOptionalNativeModule } from 'expo';

type VkIdCode = { code: string; deviceId: string };

type VkIdModule = {
  /** null — пользователь закрыл окно входа */
  authorize(state: string, codeChallenge: string): Promise<VkIdCode | null>;
};

// Только Android и только в своей сборке: в Expo Go и на iOS модуля нет
export default requireOptionalNativeModule<VkIdModule>('VkId');
