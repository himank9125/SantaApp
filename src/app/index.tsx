import { Image } from 'expo-image';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const theme = useTheme();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <View style={styles.profileRow}>
                {user?.profilePicture ? (
                  <Image source={{ uri: user.profilePicture }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <ThemedText style={styles.avatarInitial}>
                      {(user?.name || 'S').charAt(0).toUpperCase()}
                    </ThemedText>
                  </View>
                )}
                <View>
                  <ThemedText type="subtitle">{user?.name ?? 'Participant'}</ThemedText>
                  <ThemedText themeColor="textSecondary">
                    {user?.teamName ?? 'Team'} • {user?.role ?? 'user'}
                  </ThemedText>
                </View>
              </View>
              <Pressable
                onPress={logout}
                style={[styles.logoutButton, { backgroundColor: theme.backgroundElement }]}>
                <ThemedText type="smallBold">Sign out</ThemedText>
              </Pressable>
            </View>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText style={styles.tag}>CURRENT PHASE</ThemedText>
              <ThemedText type="subtitle">Registration Open</ThemedText>
              <ThemedText themeColor="textSecondary">
                Phase countdown and live status will appear here once the phase API is connected.
              </ThemedText>
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText style={styles.tag}>YOUR WISHLIST</ThemedText>
              <ThemedText>
                {user?.wishlist?.trim() ? user.wishlist : 'No wishlist added yet.'}
              </ThemedText>
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText style={styles.tag}>UPCOMING SCREENS</ThemedText>
              <ThemedText themeColor="textSecondary">
                Wishlist • Scratch Card • Guess • Results
                {user?.role === 'manager' || user?.role === 'admin'
                  ? ' • Manager Dashboard'
                  : ''}
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.hint}>
                Share the next API endpoints whenever you are ready and we will wire each screen up.
              </ThemedText>
            </ThemedView>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  logoutButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  card: {
    padding: Spacing.four,
    borderRadius: 16,
    gap: Spacing.one,
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#C62828',
  },
  hint: {
    marginTop: Spacing.one,
    fontSize: 13,
  },
});
