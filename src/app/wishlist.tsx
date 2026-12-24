import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NotOpenYetState } from '@/components/ui/state-views';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { santaService } from '@/services/santa-service';
import { isNotOpenYetError } from '@/types/santa';

export default function WishlistScreen() {
  const { user, updateLocalUser } = useAuth();
  const theme = useTheme();

  const [wishlist, setWishlist] = useState(user?.wishlist ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [notOpen, setNotOpen] = useState<string | null>(null);

  async function handleSave() {
    setError(null);
    setSuccess(null);
    setNotOpen(null);

    if (!wishlist.trim()) {
      setError('Please enter at least one wishlist item.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await santaService.updateWishlist(wishlist.trim());
      await updateLocalUser({ wishlist: res.wishlist ?? wishlist.trim() });
      setSuccess(res.message || 'Your wishlist has been updated.');
    } catch (err) {
      if (isNotOpenYetError(err)) {
        setNotOpen(err instanceof Error ? err.message : 'Editing wishlist is not open right now.');
      } else {
        setError(err instanceof Error ? err.message : 'Could not update wishlist.');
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (notOpen) {
    return <NotOpenYetState title="Wishlist locked" message={notOpen} />;
  }

  return (
    <ThemedView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.container}>
            <ThemedText themeColor="textSecondary">
              Tell your Secret Santa what you&apos;d love to receive. You can update this until the
              deadline.
            </ThemedText>

            {error ? (
              <View style={styles.errorBox}>
                <ThemedText style={styles.errorText}>{error}</ThemedText>
              </View>
            ) : null}

            {success ? (
              <View style={styles.successBox}>
                <ThemedText style={styles.successText}>{success}</ThemedText>
              </View>
            ) : null}

            <TextInput
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                },
              ]}
              placeholder="Mechanical keyboard or coffee beans"
              placeholderTextColor={theme.textSecondary}
              value={wishlist}
              onChangeText={setWishlist}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              editable={!isSaving}
            />

            <Pressable
              style={[styles.primaryButton, isSaving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving}>
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <ThemedText style={styles.primaryButtonText}>Save Wishlist</ThemedText>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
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
  input: {
    borderRadius: 12,
    padding: Spacing.three,
    fontSize: 16,
    minHeight: 140,
  },
  primaryButton: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonDisabled: { opacity: 0.7 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
