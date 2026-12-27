import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FloatingMascot } from '@/components/Mascot';
import { ToastProvider } from '@/components/Toast';
import { syncScheduledReminders } from '@/services/notifications';
import { AppStoreProvider, useAppStore, useOptionalAppStore } from '@/store/AppStore';
import { colors } from '@/theme';

function ReminderScheduler() {
  const { items, settings } = useAppStore();
  const { expiryReminder, expiryLeadDays, waterReminder, waterStart, waterEnd, waterInterval } = settings;
  useEffect(() => {
    const handle = setTimeout(() => {
      void syncScheduledReminders({ items, settings }).catch(() => undefined);
    }, 500);
    return () => clearTimeout(handle);
  }, [items, settings, expiryReminder, expiryLeadDays, waterReminder, waterStart, waterEnd, waterInterval]);
  return null;
}

function AppGate() {
  const store = useOptionalAppStore();
  if (!store) {
    return (
      <View style={styles.loading}>
        <FloatingMascot mood="sleepy" size={154} />
      </View>
    );
  }
  return (
    <>
      <StatusBar style="dark" />
      <ReminderScheduler />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ToastProvider>
          <AppGate />
        </ToastProvider>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
});

