import { Linking } from 'react-native';

import {
  aggregateRecord,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  type Permission,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

import type { HealthStatus, HeartSamples, WorkoutHealth } from './types';

export const HEALTH_SUPPORTED: boolean = true;

const PROVIDER = 'com.google.android.apps.healthdata';

// Те же разрешения объявлены в app.config.ts — менять вместе
const PERMISSIONS: Permission[] = [{ accessType: 'read', recordType: 'HeartRate' }];

export const healthStatus = async (): Promise<HealthStatus> => {
  const status = await getSdkStatus();
  if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available';
  return status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ? 'update' : 'unavailable';
};

const grantedTypes = async (): Promise<Set<string>> => {
  if ((await healthStatus()) !== 'available' || !(await initialize())) return new Set();
  const granted = await getGrantedPermissions();
  return new Set(granted.map((p) => p.recordType));
};

export const hasHealthAccess = async (): Promise<boolean> => (await grantedTypes()).has('HeartRate');

export const requestHealthAccess = async (): Promise<boolean> => {
  if (!(await initialize())) return false;
  await requestPermission(PERMISSIONS);
  return hasHealthAccess();
};

export const openHealthSettings = async (): Promise<void> => {
  if (await initialize()) openHealthConnectSettings();
};

/** Нужен выданный доступ — без него Health Connect бросает ошибку */
export const readHeartSamples = async (from: string, to: string): Promise<HeartSamples> => {
  await initialize();
  const heart = await aggregateRecord({
    recordType: 'HeartRate',
    timeRangeFilter: { operator: 'between', startTime: from, endTime: to },
  });
  return { count: heart.MEASUREMENTS_COUNT, sources: heart.dataOrigins };
};

/** Значение в допустимых сервером пределах, иначе null */
const within = (value: number, min: number, max: number): number | null => {
  const rounded = Math.round(value);
  return rounded >= min && rounded <= max ? rounded : null;
};

export const readWorkoutHealth = async (from: string, to: string): Promise<WorkoutHealth> => {
  const granted = await grantedTypes();
  const timeRangeFilter = { operator: 'between' as const, startTime: from, endTime: to };
  const health: WorkoutHealth = { heartRateAvg: null, heartRateMax: null, calories: null };

  if (granted.has('HeartRate')) {
    const heart = await aggregateRecord({ recordType: 'HeartRate', timeRangeFilter });
    if (heart.MEASUREMENTS_COUNT > 0) {
      health.heartRateAvg = within(heart.BPM_AVG, 20, 260);
      health.heartRateMax = within(heart.BPM_MAX, 20, 260);
    }
  }
  return health;
};

export const installHealthConnect = async (): Promise<void> => {
  await Linking.openURL(`market://details?id=${PROVIDER}`);
};
