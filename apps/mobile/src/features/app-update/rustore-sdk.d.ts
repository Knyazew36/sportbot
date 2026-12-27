// Типы пакета указывают на lib/, которого нет при установке из архива репозитория, —
// описываем только то, чем пользуемся (src/index.tsx и src/types.ts пакета)
declare module 'react-native-rustore-update' {
  export const Events: { INSTALL_STATE_UPDATE: string };
  export const UpdateAvailability: { UPDATE_AVAILABLE: number };
  export const InstallStatus: { DOWNLOADED: number };
  export const AppUpdateType: { FLEXIBLE: number };

  export const eventEmitter: {
    addListener: (
      event: string,
      listener: (state: { installStatus?: number }) => void,
    ) => { remove: () => void };
  };

  const client: {
    init: () => void;
    getAppUpdateInfo: () => Promise<{ updateAvailability: number; installStatus: number }>;
    download: () => Promise<number>;
    completeUpdate: (type: number) => Promise<boolean>;
  };
  export default client;
}
