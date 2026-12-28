import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import type { AppData } from '@/types';
import { itemReminderMoments, waterReminderHours } from '@/domain/inventory';

export const EXPIRY_CHANNEL = 'expiry-reminders';
export const WATER_CHANNEL = 'water-reminders';
export type NotificationAccess = 'granted' | 'denied' | 'undetermined' | 'unavailable';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureAndroidChannels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(EXPIRY_CHANNEL, {
    name: '食物到期提醒',
    description: '临期和到期食物的温和提醒',
    importance: AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 180, 120, 180],
    lightColor: '#FF8A65',
  });
  await Notifications.setNotificationChannelAsync(WATER_CHANNEL, {
    name: '喝水提醒',
    description: '在设定的时段轻声提醒喝水',
    importance: AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 120, 100, 120],
    lightColor: '#55C7B8',
  });
}

export async function getNotificationAccess(): Promise<NotificationAccess> {
  if (Platform.OS === 'web') return 'unavailable';
  const permission = await Notifications.getPermissionsAsync();
  return permission.status as NotificationAccess;
}

export async function requestNotificationAccess(): Promise<NotificationAccess> {
  if (Platform.OS === 'web') return 'unavailable';
  try {
    await ensureAndroidChannels();
  } catch {
    // Some emulators do not expose channels until the first native prompt.
  }
  let permission = await Notifications.getPermissionsAsync();
  if (permission.status !== 'granted') {
    permission = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: false, allowSound: true },
    });
  }
  return permission.status as NotificationAccess;
}

export async function cancelAllReminders() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function syncScheduledReminders(data: Pick<AppData, 'items' | 'settings'>, now: Date = new Date()) {
  if (Platform.OS === 'web') return { scheduled: 0, reason: 'web-preview' as const };
  await ensureAndroidChannels();
  const access = await getNotificationAccess();
  if (access !== 'granted') return { scheduled: 0, reason: access };
  await Notifications.cancelAllScheduledNotificationsAsync();
  let scheduled = 0;

  if (data.settings.expiryReminder) {
    for (const item of data.items) {
      for (const moment of itemReminderMoments(item, data.settings.expiryLeadDays, now)) {
        const dayCopy = moment.offsetDays === 0
          ? '今天到期'
          : moment.offsetDays === 1
            ? '明天到期'
            : `还有 ${moment.offsetDays} 天到期`;
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⏰ 妥妥的货架提醒',
            body: `「${moment.itemName}」${dayCopy}，记得优先吃掉它呀～`,
            sound: 'default',
            data: { route: '/shelf', itemId: moment.itemId, kind: 'expiry' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: moment.date,
            channelId: EXPIRY_CHANNEL,
          },
        });
        scheduled += 1;
      }
    }
  }

  if (data.settings.waterReminder) {
    const waterCopy = [
      '咕嘟咕嘟～现在喝几口水，让小团子也精神起来。',
      '忙碌之余，给自己 30 秒喝口水吧。',
      '杯子在等你，轻轻喝一口也很好。',
      '补充一点水分，下一段专注会更有精神。',
    ];
    const slots = waterReminderHours(data.settings);
    for (let index = 0; index < slots.length; index += 1) {
      const slot = slots[index];
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 该喝口水啦',
          body: waterCopy[index % waterCopy.length],
          sound: 'default',
          data: { route: '/water', kind: 'water' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: slot.hour,
          minute: slot.minute,
          channelId: WATER_CHANNEL,
        },
      });
      scheduled += 1;
    }
  }

  return { scheduled, reason: 'ok' as const };
}

export async function countScheduledReminders() {
  if (Platform.OS === 'web') return 0;
  try {
    const list = await Notifications.getAllScheduledNotificationsAsync();
    return list.length;
  } catch {
    return 0;
  }
}


