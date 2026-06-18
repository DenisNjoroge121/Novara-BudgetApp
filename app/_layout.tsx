// app/_layout.tsx (fixed version)
import { AuthProvider } from '@/hooks/useAuth';
import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  useEffect(() => {
  // Only request permissions if Notifications is available
  const requestPermissions = async () => {
    try {
      // Dynamically import notifications to avoid Expo Go issues
      const Notifications = await import('expo-notifications').catch(() => null);
      
      if (Notifications && Notifications.requestPermissionsAsync) {
        const { status } = await Notifications.requestPermissionsAsync();
        console.log('Notification permission status:', status);
      }
    } catch (error) {
      console.log('Notifications not available in Expo Go');
    }
  };
  
  requestPermissions();
}, []);
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="auth/login" options={{ headerShown: false }} />
          <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="expenses/add" options={{ headerShown: false }} />
          <Stack.Screen name="expenses/add-recurring" options={{ headerShown: false }} />
          <Stack.Screen name="settings/export" options={{ headerShown: false }} />
          <Stack.Screen name="settings/categories" options={{ headerShown: false }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
