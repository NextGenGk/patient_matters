import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';

type NotificationsModule = typeof import('expo-notifications');

export const PUSH_CHANNEL_ID = 'patient-updates-v2';

// SDK 57: `Constants.appOwnership` / `expoGoConfig` are deprecated and null in
// Expo Go, so they silently return false and re-enable the crashing native
// calls. `isRunningInExpoGo()` is the supported detection API.
export const isExpoGo = Platform.OS !== 'web' && isRunningInExpoGo();

const LEGACY_PUSH_CHANNEL_IDS = ['patient-updates'];

export async function ensurePushChannel(notifications: NotificationsModule): Promise<void> {
  if (Platform.OS !== 'android' || isExpoGo) return;

  await notifications.setNotificationChannelAsync(PUSH_CHANNEL_ID, {
    name: 'Patient Updates',
    description: 'Appointments, prescriptions, payments and reminders',
    importance: notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#048256',
    enableVibrate: true,
    showBadge: true,
    enableLights: true,
  });

  await notifications.setNotificationChannelAsync('appointments', {
    name: 'Appointments',
    description: 'Booking confirmations, reminders, and updates',
    importance: notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#048256',
    enableVibrate: true,
    showBadge: true,
    enableLights: true,
  });

  await notifications.setNotificationChannelAsync('calls', {
    name: 'Consultation Calls',
    description: 'Incoming video consultations and call notifications',
    importance: notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 500, 250, 500],
    lightColor: '#048256',
    enableVibrate: true,
    showBadge: true,
    enableLights: true,
  });

  for (const legacyChannelId of LEGACY_PUSH_CHANNEL_IDS) {
    await notifications.deleteNotificationChannelAsync(legacyChannelId).catch(() => {});
  }
}
