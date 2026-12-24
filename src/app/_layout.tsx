import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { LoadingState } from '@/components/ui/state-views';
import { AuthProvider, useAuth } from '@/context/auth-context';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isAuthenticated, isHydrating } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!isHydrating) {
      SplashScreen.hideAsync();
    }
  }, [isHydrating]);

  useEffect(() => {
    if (isHydrating) return;

    const inAuthScreen = segments[0] === 'login' || segments[0] === 'register';

    if (!isAuthenticated && !inAuthScreen) {
      router.replace('/login');
    } else if (isAuthenticated && inAuthScreen) {
      router.replace('/');
    }
  }, [isAuthenticated, isHydrating, segments, router]);

  if (isHydrating) {
    return <LoadingState message="Restoring your session..." />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="index" />
      <Stack.Screen name="wishlist" options={{ headerShown: true, title: 'Wishlist' }} />
      <Stack.Screen name="scratch-card" options={{ headerShown: true, title: 'Scratch Card' }} />
      <Stack.Screen name="guess" options={{ headerShown: true, title: 'Guess Your Santa' }} />
      <Stack.Screen name="results" options={{ headerShown: true, title: 'Results' }} />
      <Stack.Screen name="manager" options={{ headerShown: true, title: 'Manager Dashboard' }} />
      <Stack.Screen name="explore" options={{ headerShown: true, title: 'Explore' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
