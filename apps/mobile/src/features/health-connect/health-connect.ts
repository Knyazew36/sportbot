import type { HealthStatus, WorkoutHealth } from './types';

// Health Connect есть только на Android (health-connect.android.ts). Здесь — заглушка для остальных платформ
export const HEALTH_SUPPORTED: boolean = false;

export const healthStatus = async (): Promise<HealthStatus> => 'unavailable';
export const hasHealthAccess = async (): Promise<boolean> => false;
export const requestHealthAccess = async (): Promise<boolean> => false;
export const readWorkoutHealth = async (_from: string, _to: string): Promise<WorkoutHealth> => ({
  heartRateAvg: null,
  heartRateMax: null,
  calories: null,
});
export const installHealthConnect = async (): Promise<void> => {};
