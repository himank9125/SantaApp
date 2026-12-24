import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState, NotOpenYetState } from '@/components/ui/state-views';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { santaService } from '@/services/santa-service';
import { isNotOpenYetError, type MyResult, type ResultEntry } from '@/types/santa';

export default function ResultsScreen() {
  const [myResult, setMyResult] = useState<MyResult | null>(null);
  const [allResults, setAllResults] = useState<ResultEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notOpen, setNotOpen] = useState<string | null>(null);

  const loadResults = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setNotOpen(null);
    try {
      const [mine, all] = await Promise.all([
        santaService.getMyResult(),
        santaService.getResults(),
      ]);
      setMyResult(mine);
      setAllResults(all);
    } catch (err) {
      if (isNotOpenYetError(err)) {
        setNotOpen(
          err instanceof Error
            ? err.message
            : 'Results are not open yet. Check back after the final reveal!'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load results.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  if (loading) {
    return <LoadingState message="Loading results..." />;
  }
  if (notOpen) {
    return <NotOpenYetState title="Final reveal not open yet" message={notOpen} />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={() => loadResults()} />;
  }

  const santa = myResult?.santa ?? myResult?.secretSanta;
  const isCorrect = myResult?.isCorrect ?? myResult?.correct;

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadResults(true)} />
        }>
        <View style={styles.container}>
          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText style={styles.tag}>YOUR SECRET SANTA</ThemedText>
            <ThemedText type="subtitle">{santa?.name ?? 'Revealed'}</ThemedText>
            {santa?.teamName ? (
              <ThemedText themeColor="textSecondary">{santa.teamName}</ThemedText>
            ) : null}
            {typeof isCorrect === 'boolean' ? (
              <ThemedText style={isCorrect ? styles.correctText : styles.wrongText}>
                {isCorrect ? 'You guessed correctly!' : 'Not quite this time!'}
              </ThemedText>
            ) : null}
            {myResult?.guessedSanta?.name ? (
              <ThemedText themeColor="textSecondary" style={styles.meta}>
                Your guess: {myResult.guessedSanta.name}
              </ThemedText>
            ) : null}
          </ThemedView>

          <ThemedText type="subtitle" style={styles.sectionTitle}>
            All Results
          </ThemedText>

          {allResults.length === 0 ? (
            <ThemedText themeColor="textSecondary">No results published yet.</ThemedText>
          ) : (
            <View style={styles.list}>
              {allResults.map((entry, idx) => {
                const giverName =
                  entry.giver?.name ?? entry.santa?.name ?? 'Secret Santa';
                const receiverName =
                  entry.receiver?.name ?? entry.user?.name ?? 'Participant';
                const entryCorrect = entry.isCorrect ?? entry.correct;
                return (
                  <ThemedView
                    key={entry.id ?? `${giverName}-${receiverName}-${idx}`}
                    type="backgroundElement"
                    style={styles.resultRow}>
                    <View style={styles.rowText}>
                      <ThemedText type="smallBold">
                        {giverName} → {receiverName}
                      </ThemedText>
                      {entry.guessedSanta?.name ? (
                        <ThemedText themeColor="textSecondary" style={styles.meta}>
                          Guessed: {entry.guessedSanta.name}
                        </ThemedText>
                      ) : null}
                    </View>
                    {typeof entryCorrect === 'boolean' ? (
                      <ThemedText style={entryCorrect ? styles.correctText : styles.wrongText}>
                        {entryCorrect ? '✓' : '✗'}
                      </ThemedText>
                    ) : null}
                  </ThemedView>
                );
              })}
            </View>
          )}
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
  sectionTitle: {
    marginTop: Spacing.one,
  },
  list: {
    gap: Spacing.two,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.three,
    borderRadius: 12,
    gap: Spacing.two,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  meta: {
    fontSize: 13,
  },
  correctText: {
    color: '#2E7D32',
    fontWeight: '700',
  },
  wrongText: {
    color: '#C62828',
    fontWeight: '700',
  },
});
