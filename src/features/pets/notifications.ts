import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus, SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';

import type { CareReminder } from './store';

export async function scheduleCareReminder(reminder: CareReminder, petName: string): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  const triggerDate = new Date(`${reminder.dueDate}T09:00:00`);
  if (triggerDate.getTime() <= Date.now()) return null;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('pet-care', {
        name: 'Pet care reminders',
        importance: AndroidImportance.DEFAULT,
      });
    }
    let permission = await Notifications.getPermissionsAsync();
    const canNotify = () => permission.granted
      || permission.ios?.status === IosAuthorizationStatus.PROVISIONAL;
    if (!canNotify() && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
    if (!canNotify()) return null;

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `${petName} care reminder`,
        body: reminder.title,
        data: { reminderId: reminder.id },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: 'pet-care' } : {}),
      },
    });
  } catch {
    return null;
  }
}

export async function cancelCareReminderNotification(notificationId: string | null) {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Local reminders stay available if the OS can no longer find a notification.
  }
}
