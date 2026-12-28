import { useVkIdLogin } from '@sportbot/api/entities/session';

import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { authorizeVkId } from './vk-id';

export const VkIdButton = () => {
  const login = useVkIdLogin(authorizeVkId);

  return (
    <SoftButton variant="tonal" loading={login.isPending} onPress={() => login.mutate()}>
      Войти через VK ID
    </SoftButton>
  );
};
