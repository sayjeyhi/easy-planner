import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Template } from '@/types/database';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web') {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  return finalStatus;
}

export async function scheduleTemplateNotifications(template: Template) {
  if (!template.schedule_enabled || Platform.OS === 'web') {
    return;
  }

  await cancelTemplateNotifications(template.id);

  const [hours, minutes] = (template.schedule_time || '09:00').split(':').map(Number);

  if (template.schedule_type === 'daily') {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to fill out your template!',
        body: template.name,
        data: { templateId: template.id },
      },
      trigger: {
        type: 'calendar',
        hour: hours,
        minute: minutes,
        repeats: true,
      } as Notifications.CalendarTriggerInput,
    });
  } else if (
    template.schedule_type === 'weekly' ||
    template.schedule_type === 'custom'
  ) {
    const days = template.schedule_days || [];
    for (const day of days) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time to fill out your template!',
          body: template.name,
          data: { templateId: template.id },
        },
        trigger: {
          type: 'calendar',
          weekday: day + 1,
          hour: hours,
          minute: minutes,
          repeats: true,
        } as Notifications.CalendarTriggerInput,
      });
    }
  }
}

export async function cancelTemplateNotifications(templateId: string) {
  if (Platform.OS === 'web') {
    return;
  }

  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  for (const notification of scheduledNotifications) {
    if (notification.content.data?.templateId === templateId) {
      await Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      );
    }
  }
}

export async function cancelAllNotifications() {
  if (Platform.OS === 'web') {
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function addNotificationReceivedListener(
  listener: (notification: Notifications.Notification) => void
) {
  return Notifications.addNotificationReceivedListener(listener);
}

export function addNotificationResponseReceivedListener(
  listener: (response: Notifications.NotificationResponse) => void
) {
  return Notifications.addNotificationResponseReceivedListener(listener);
}
