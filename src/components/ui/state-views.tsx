import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" color="#C62828" />
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
    </ThemedView>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.icon}>!</ThemedText>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.retryButton}>
          <ThemedText style={styles.retryText}>Try again</ThemedText>
        </Pressable>
      ) : null}
    </ThemedView>
  );
}

export function NotOpenYetState({
  title = 'Not open yet',
  message = 'This Secret Santa phase has not opened yet. Check back once the organizer activates it.',
}: {
  title?: string;
  message?: string;
}) {
  const theme = useTheme();
  return (
    <ThemedView style={styles.container}>
      <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText style={styles.badgeText}>LOCKED</ThemedText>
      </View>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  icon: {
    fontSize: 32,
    fontWeight: '700',
    color: '#C62828',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#C62828',
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: Spacing.one,
  },
  badge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 999,
    marginBottom: Spacing.one,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#C62828',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 20,
  },
  retryButton: {
    marginTop: Spacing.two,
    backgroundColor: '#C62828',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
