import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { santaService } from '@/services/santa-service';
import type { EventDetails } from '@/types/santa';

function formatCountdown(targetIso?: string): string | null {
  if (!targetIso) return null;
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) return null;
  const diff = target - Date.now();
  if (diff <= 0) return 'Now';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${hours}h ${mins}m ${secs}s`;
}

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const theme = useTheme();

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const loadEvent = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await santaService.getEvent();
      setEvent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load active event.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const targetDate =
    event?.countdownTarget ||
    event?.nextPhaseAt ||
    event?.revealAt ||
    event?.guessOpenAt ||
    event?.scratchOpenAt ||
    event?.drawDate ||
    event?.registrationDeadline;

  useEffect(() => {
    if (!targetDate) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const countdown = formatCountdown(targetDate);
  const isManager = user?.role === 'manager' || user?.role === 'admin';
  const phaseLabel = event?.phase || event?.status || 'Registration Open';

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadEvent(true)} />
          }>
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
                <View style={styles.profileText}>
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

            <ThemedView type="backgroundElement" style={styles.phaseCard}>
              <ThemedText style={styles.tag}>CURRENT PHASE</ThemedText>
              {loading ? (
                <ActivityIndicator color="#C62828" style={styles.loader} />
              ) : error ? (
                <View style={styles.errorWrap}>
                  <ThemedText style={styles.errorText}>{error}</ThemedText>
                  <Pressable onPress={() => loadEvent()}>
                    <ThemedText style={styles.retryLink}>Retry</ThemedText>
                  </Pressable>
                </View>
              ) : (
                <>
                  <ThemedText type="subtitle">{event?.name || 'Secret Santa'}</ThemedText>
                  <ThemedText style={styles.phaseValue}>{phaseLabel}</ThemedText>
                  {countdown ? (
                    <View style={styles.countdownRow}>
                      <ThemedText themeColor="textSecondary">Countdown:</ThemedText>
                      <ThemedText style={styles.countdownValue}>{countdown}</ThemedText>
                    </View>
                  ) : null}
                  {event?.description ? (
                    <ThemedText themeColor="textSecondary">{event.description}</ThemedText>
                  ) : null}
                </>
              )}
            </ThemedView>

            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText style={styles.tag}>YOUR WISHLIST</ThemedText>
              <ThemedText>
                {user?.wishlist?.trim() ? user.wishlist : 'No wishlist added yet.'}
              </ThemedText>
            </ThemedView>

            <View style={styles.navGrid}>
              <Link href="/wishlist" asChild>
                <Pressable style={{ ...styles.navCard, backgroundColor: theme.backgroundElement }}>
                  <ThemedText type="smallBold">Wishlist</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.navDesc}>
                    Edit your gift ideas
                  </ThemedText>
                </Pressable>
              </Link>

              <Link href="/scratch-card" asChild>
                <Pressable style={{ ...styles.navCard, backgroundColor: theme.backgroundElement }}>
                  <ThemedText type="smallBold">Scratch Card</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.navDesc}>
                    Reveal who you gift
                  </ThemedText>
                </Pressable>
              </Link>

              <Link href="/guess" asChild>
                <Pressable style={{ ...styles.navCard, backgroundColor: theme.backgroundElement }}>
                  <ThemedText type="smallBold">Guess Santa</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.navDesc}>
                    Pick your Secret Santa
                  </ThemedText>
                </Pressable>
              </Link>

              <Link href="/results" asChild>
                <Pressable style={{ ...styles.navCard, backgroundColor: theme.backgroundElement }}>
                  <ThemedText type="smallBold">Results</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.navDesc}>
                    Final reveal & scoreboard
                  </ThemedText>
                </Pressable>
              </Link>
            </View>

            {isManager ? (
              <Link href="/manager" asChild>
                <Pressable style={styles.managerBanner}>
                  <View>
                    <ThemedText style={styles.managerTitle}>Manager Dashboard</ThemedText>
                    <ThemedText style={styles.managerSub}>
                      Manage users, run the draw, and view assignments
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.managerArrow}>→</ThemedText>
                </Pressable>
              </Link>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { padding: Spacing.four },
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
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    flex: 1,
  },
  profileText: {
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
  phaseCard: {
    padding: Spacing.four,
    borderRadius: 16,
    gap: Spacing.one,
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
  loader: {
    alignSelf: 'flex-start',
    marginTop: Spacing.two,
  },
  errorWrap: {
    gap: Spacing.one,
  },
  errorText: {
    color: '#B71C1C',
    fontSize: 14,
  },
  retryLink: {
    color: '#C62828',
    fontWeight: '600',
  },
  phaseValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#C62828',
    textTransform: 'capitalize',
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  countdownValue: {
    fontWeight: '700',
    fontSize: 16,
  },
  navGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  navCard: {
    width: '48%',
    flexGrow: 1,
    padding: Spacing.three,
    borderRadius: 14,
    gap: 4,
  },
  navDesc: {
    fontSize: 13,
  },
  managerBanner: {
    backgroundColor: '#C62828',
    borderRadius: 16,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  managerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  managerSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 2,
  },
  managerArrow: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
});
