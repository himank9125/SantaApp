import { Image } from 'expo-image';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState, NotOpenYetState } from '@/components/ui/state-views';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { santaService } from '@/services/santa-service';
import { isNotOpenYetError, type Participant } from '@/types/santa';

export default function GuessScreen() {
  const { user } = useAuth();
  const theme = useTheme();

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [notOpen, setNotOpen] = useState<string | null>(null);

  const loadParticipants = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotOpen(null);
    try {
      const list = await santaService.getParticipants();
      setParticipants(list.filter((p) => p.id !== user?.id));
    } catch (err) {
      if (isNotOpenYetError(err)) {
        setNotOpen(err instanceof Error ? err.message : 'Guessing is not open yet.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load participants.');
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  async function handleSubmit() {
    if (!selectedId) {
      setSubmitError('Please select a participant first.');
      return;
    }
    setSubmitError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await santaService.submitGuess(selectedId);
      setSuccess(res.message || 'Your guess has been saved!');
    } catch (err) {
      if (isNotOpenYetError(err)) {
        setNotOpen(err instanceof Error ? err.message : 'Guessing is not open yet.');
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Unable to save guess.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading participants..." />;
  }
  if (notOpen) {
    return <NotOpenYetState title="Guessing not open yet" message={notOpen} />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={loadParticipants} />;
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <ThemedText themeColor="textSecondary">
            Who do you think is your Secret Santa? Select one colleague and save your guess.
          </ThemedText>

          {submitError ? (
            <View style={styles.errorBox}>
              <ThemedText style={styles.errorText}>{submitError}</ThemedText>
            </View>
          ) : null}

          {success ? (
            <View style={styles.successBox}>
              <ThemedText style={styles.successText}>{success}</ThemedText>
            </View>
          ) : null}

          <View style={styles.list}>
            {participants.map((p) => {
              const isSelected = selectedId === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setSelectedId(p.id)}
                  style={[
                    styles.item,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: isSelected ? '#C62828' : 'transparent',
                    },
                  ]}>
                  {p.profilePicture ? (
                    <Image source={{ uri: p.profilePicture }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <ThemedText style={styles.avatarInitial}>
                        {(p.name || '?').charAt(0).toUpperCase()}
                      </ThemedText>
                    </View>
                  )}
                  <View style={styles.itemText}>
                    <ThemedText type="smallBold">{p.name}</ThemedText>
                    {p.teamName ? (
                      <ThemedText themeColor="textSecondary" style={styles.team}>
                        {p.teamName}
                      </ThemedText>
                    ) : null}
                  </View>
                  <View style={[styles.radio, isSelected && styles.radioSelected]} />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={[styles.primaryButton, (!selectedId || submitting) && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!selectedId || submitting}>
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ThemedText style={styles.primaryButtonText}>Save Guess</ThemedText>
            )}
          </Pressable>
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
  errorBox: {
    backgroundColor: '#FDECEA',
    borderLeftWidth: 3,
    borderLeftColor: '#C62828',
    padding: Spacing.three,
    borderRadius: 8,
  },
  errorText: { color: '#B71C1C', fontSize: 14 },
  successBox: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 3,
    borderLeftColor: '#2E7D32',
    padding: Spacing.three,
    borderRadius: 8,
  },
  successText: { color: '#1B5E20', fontSize: 14 },
  list: { gap: Spacing.two },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 12,
    borderWidth: 2,
  },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  avatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  itemText: { flex: 1 },
  team: { fontSize: 13 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#999999',
  },
  radioSelected: {
    borderColor: '#C62828',
    backgroundColor: '#C62828',
  },
  primaryButton: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
