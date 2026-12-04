import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../context/AppContext';
import { Colors, Fonts } from '../theme/tokens';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: Colors.background,
            },
            headerTintColor: Colors.primary,
            headerTitleStyle: {
              fontFamily: Fonts.serif,
              fontWeight: '700',
              fontSize: 17,
              color: Colors.primary,
            },
            headerShadowVisible: false,
            contentStyle: {
              backgroundColor: Colors.background,
            },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="quiz"
            options={{
              title: '敬語トレーニング',
              headerBackTitle: '戻る',
            }}
          />
          <Stack.Screen
            name="result"
            options={{
              title: '学習結果',
              headerBackVisible: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="paywall"
            options={{
              title: '完全版のご案内',
              presentation: 'modal',
            }}
          />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
