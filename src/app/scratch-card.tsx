import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ScratchCard } from '@/components/scratch-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState, NotOpenYetState } from '@/components/ui/state-views';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { santaService } from '@/services/santa-service';
import { isNotOpenYetError, type ScratchResult } from '@/types/santa';

export default function ScratchCardScreen() {
  const [data, setData] = useState<ScratchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notOpen, setNotOpen] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const loadScratch = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotOpen(null);
    try {
      const res = await santaService.scratch();
      setData(res);
    } catch (err) {
      if (isNotOpenYetError(err)) {
        setNotOpen(
          err instanceof Error
            ? err.message
            : 'Scratch card is not open yet. Wait until the draw is complete.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load scratch card.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScratch();
  }, [loadScratch]);

  if (loading) {
    return <LoadingState message="Preparing your scratch card..." />;
  }
  if (notOpen) {
    return <NotOpenYetState title="Scratch card not open yet" message={notOpen} />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={loadScratch} />;
  }

  const receiver = data?.receiver ?? data?.assignedReceiver;
  const wishlist = receiver?.wishlist || data?.wishlist;

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <ThemedText themeColor="textSecondary">
            {revealed
              ? 'You are the Secret Santa for:'
              : 'Use your finger to scratch the foil below and reveal who you are gifting!'}
          </ThemedText>

          <ScratchCard revealed={revealed} onReveal={() => setRevealed(true)}>
            <ThemedView type="backgroundElement" style={styles.revealBox}>
              {receiver?.profilePicture ? (
                <Image source={{ uri: receiver.profilePicture }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <ThemedText style={styles.avatarInitial}>
                    {(receiver?.name || 'G').charAt(0).toUpperCase()}
                  </ThemedText>
                </View>
              )}
              <ThemedText style={styles.tag}>YOU ARE GIFTING</ThemedText>
              <ThemedText type="title" style={styles.name}>
                {receiver?.name ?? 'Your Match'}
              </ThemedText>
              {receiver?.teamName ? (
                <ThemedText themeColor="textSecondary">{receiver.teamName}</ThemedText>
              ) : null}
              {wishlist ? (
                <View style={styles.wishlistWrap}>
                  <ThemedText type="smallBold">Wishlist:</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.wishlistText}>
                    {wishlist}
                  </ThemedText>
                </View>
              ) : null}
            </ThemedView>
          </ScratchCard>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { padding: Spacing.four },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  revealBox: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#C62828',
  },
  name: {
    textAlign: 'center',
    fontSize: 26,
  },
  wishlistWrap: {
    marginTop: Spacing.two,
    alignItems: 'center',
    gap: 2,
  },
  wishlistText: {
    textAlign: 'center',
  },
});
