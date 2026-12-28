import VkId from '../../../modules/vk-id';

/** Кнопка есть, только если в сборке есть нативный модуль и задан ID приложения VK ID */
export const VK_ID_AVAILABLE = !!VkId && !!process.env.EXPO_PUBLIC_VKID_CLIENT_ID;

export const authorizeVkId = (state: string, codeChallenge: string) => {
  if (!VkId) throw new Error('Вход через VK недоступен в этой сборке');
  return VkId.authorize(state, codeChallenge);
};
