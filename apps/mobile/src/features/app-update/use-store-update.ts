import { useEffect } from 'react';

import { toast } from '@/shared/ui/kit/toast';

import { loadRustoreSdk } from './rustore';

/**
 * Мягкое обновление: раз за запуск спрашиваем RuStore о новой версии, он сам предлагает её скачать.
 * Установку подтверждает человек — она перезапускает приложение, а он может быть на тренировке.
 * Любой сбой (нет RuStore, не авторизован, нет сети) молча пропускаем: человеку с этим делать нечего
 */
export const useStoreUpdate = () => {
  useEffect(() => {
    const sdk = loadRustoreSdk();
    if (!sdk) return;

    const { default: client, eventEmitter, Events, InstallStatus, UpdateAvailability, AppUpdateType } = sdk;
    const warn = (error: unknown) => console.warn('Обновление из RuStore не проверено', error);

    const offerRestart = () =>
      toast('Обновление скачано', {
        id: 'store-update',
        duration: Infinity,
        action: {
          label: 'Перезапустить',
          onClick: () => void client.completeUpdate(AppUpdateType.FLEXIBLE).catch(warn),
        },
      });

    client.init();
    const subscription = eventEmitter.addListener(Events.INSTALL_STATE_UPDATE, (state) => {
      if (state.installStatus === InstallStatus.DOWNLOADED) offerRestart();
    });

    const check = async () => {
      const info = await client.getAppUpdateInfo();
      // Скачали в прошлый запуск, но не установили
      if (info.installStatus === InstallStatus.DOWNLOADED) offerRestart();
      else if (info.updateAvailability === UpdateAvailability.UPDATE_AVAILABLE) await client.download();
    };
    void check().catch(warn);

    return () => subscription.remove();
  }, []);
};
