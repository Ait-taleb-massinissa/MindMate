import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

const DAILY_MESSAGES = [
  'How are you feeling today? Check in takes 60 seconds. 💙',
  'Your streak is waiting. Take a moment for yourself.',
  'Good evening. MindMate is ready when you are.',
  'One small check-in can change how you process your day.',
  'The people who check in consistently report feeling 40% better. You\'re one of them.',
  'Even on hard days — especially on hard days — checking in helps.',
  'Your mood history is building something valuable. Keep going.',
];

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyCheckin(timeString: string): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const [hour, minute] = timeString.split(':').map(Number);
  const randomMsg = DAILY_MESSAGES[Math.floor(Math.random() * DAILY_MESSAGES.length)];

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'MindMate 🌿',
      body: randomMsg,
      sound: true,
      data: { screen: 'checkin' },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
    },
  });
}

export async function scheduleWeeklyInsight(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Your week in review 📊',
      body: 'Your AI mood insight for this week is ready.',
      data: { screen: 'home' },
    },
    trigger: {
      weekday: 1,
      hour: 19,
      minute: 0,
      repeats: true,
    },
  });
}

export async function scheduleStreakReminder(streak: number): Promise<void> {
  if (streak < 3) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Don't break your ${streak}-day streak! 🔥`,
      body: 'Check in today to keep your momentum going.',
      data: { screen: 'checkin' },
    },
    trigger: { seconds: 3600 },
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
