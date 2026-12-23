// Общий клиент — из пакета @sportbot/api, здесь только то, что есть у мобилки:
// кеш с тостами, персист поверх MMKV и сессионный пользователь
export * from '@sportbot/api/client';
export { getPersistOptions, queryClient, resumePersistedMutations } from './query-client';
export { apiDomain } from './model/constants';
export { enterGuest, forgetGuest, hasGuestData, isGuest, useIsGuest } from './model/guest';
export { useRejectedCopy } from './model/guest-copies';
export { useHasGuestRecords, useTransferPhase } from './model/guest-transfer';
export { isSessionExpired, useKnownUserId, useSessionExpired } from './model/session-expired';
export { clearSessionUserId, isSessionUserConfirmed, getSessionUserId, setSessionUserId } from './model/session-user';
