import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState, NotOpenYetState } from '@/components/ui/state-views';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { santaService } from '@/services/santa-service';
import { isNotOpenYetError, type AdminUser, type AssignmentEntry } from '@/types/santa';

export default function ManagerDashboardScreen() {
  const { user } = useAuth();
  const theme = useTheme();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [assignments, setAssignments] = useState<AssignmentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [assignmentsNote, setAssignmentsNote] = useState<string | null>(null);

  const isManager = user?.role === 'manager' || user?.role === 'admin';

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setAssignmentsNote(null);
    try {
      const userList = await santaService.getAdminUsers();
      setUsers(userList);

      try {
        const list = await santaService.getAssignments();
        setAssignments(list);
      } catch (assignErr) {
        if (isNotOpenYetError(assignErr)) {
          setAssignmentsNote('Assignments will appear after final reveal.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isManager) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isManager, loadData]);

  async function handleRunDraw() {
    setStatusMessage(null);
    setIsDrawing(true);
    try {
      const res = await santaService.runDraw();
      setStatusMessage(res.message || 'Secret Santa draw completed!');
      await loadData(true);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to run draw.');
    } finally {
      setIsDrawing(false);
    }
  }

  function confirmDelete(target: AdminUser) {
    Alert.alert('Remove user', `Remove ${target.name} from Secret Santa?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await santaService.deleteUser(target.id);
            setUsers((prev) => prev.filter((u) => u.id !== target.id));
            setStatusMessage(`Removed ${target.name}.`);
          } catch (err) {
            setStatusMessage(err instanceof Error ? err.message : 'Failed to remove user.');
          }
        },
      },
    ]);
  }

  async function handleResetPassword(userId: string) {
    if (newPassword.length < 6) {
      setStatusMessage('New password must be at least 6 characters.');
      return;
    }
    try {
      const res = await santaService.resetUserPassword(userId, newPassword);
      setStatusMessage(res.message || 'Password reset successfully.');
      setResetTargetId(null);
      setNewPassword('');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  }

  if (!isManager) {
    return (
      <NotOpenYetState
        title="Manager access required"
        message="This dashboard is only available to users with the manager role."
      />
    );
  }
  if (loading) {
    return <LoadingState message="Loading manager dashboard..." />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={() => loadData()} />;
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} />
        }>
        <View style={styles.container}>
          {statusMessage ? (
            <ThemedView type="backgroundElement" style={styles.statusBox}>
              <ThemedText>{statusMessage}</ThemedText>
            </ThemedView>
          ) : null}

          <Pressable
            style={[styles.drawButton, isDrawing && styles.buttonDisabled]}
            onPress={handleRunDraw}
            disabled={isDrawing}>
            {isDrawing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ThemedText style={styles.drawButtonText}>Run Secret Santa Draw</ThemedText>
            )}
          </Pressable>

          <ThemedText type="subtitle">Users ({users.length})</ThemedText>

          <View style={styles.list}>
            {users.map((u) => (
              <ThemedView key={u.id} type="backgroundElement" style={styles.userCard}>
                <View style={styles.userHeader}>
                  <View style={styles.userInfo}>
                    <ThemedText type="smallBold">{u.name}</ThemedText>
                    <ThemedText themeColor="textSecondary" style={styles.meta}>
                      {u.email} • {u.teamName} • {u.role}
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.smallBtn}
                    onPress={() => {
                      setResetTargetId(resetTargetId === u.id ? null : u.id);
                      setNewPassword('');
                    }}>
                    <ThemedText style={styles.smallBtnText}>Reset password</ThemedText>
                  </Pressable>
                  <Pressable style={styles.deleteBtn} onPress={() => confirmDelete(u)}>
                    <ThemedText style={styles.deleteBtnText}>Remove</ThemedText>
                  </Pressable>
                </View>

                {resetTargetId === u.id ? (
                  <View style={styles.resetRow}>
                    <TextInput
                      style={[
                        styles.input,
                        { color: theme.text, backgroundColor: theme.background },
                      ]}
                      placeholder="New password"
                      placeholderTextColor={theme.textSecondary}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                    />
                    <Pressable
                      style={styles.confirmBtn}
                      onPress={() => handleResetPassword(u.id)}>
                      <ThemedText style={styles.confirmBtnText}>Save</ThemedText>
                    </Pressable>
                  </View>
                ) : null}
              </ThemedView>
            ))}
          </View>

          <ThemedText type="subtitle" style={styles.sectionTop}>
            Assignments
          </ThemedText>

          {assignmentsNote ? (
            <ThemedText themeColor="textSecondary">{assignmentsNote}</ThemedText>
          ) : assignments.length === 0 ? (
            <ThemedText themeColor="textSecondary">No assignments to show yet.</ThemedText>
          ) : (
            <View style={styles.list}>
              {assignments.map((a, idx) => {
                const giver = a.giver?.name ?? a.santa?.name ?? 'Santa';
                const receiver = a.receiver?.name ?? 'Receiver';
                return (
                  <ThemedView
                    key={a.id ?? `${giver}-${receiver}-${idx}`}
                    type="backgroundElement"
                    style={styles.assignRow}>
                    <ThemedText type="smallBold">
                      {giver} → {receiver}
                    </ThemedText>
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
  statusBox: {
    padding: Spacing.three,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#C62828',
  },
  drawButton: {
    backgroundColor: '#C62828',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonDisabled: { opacity: 0.7 },
  drawButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  list: { gap: Spacing.two },
  userCard: { padding: Spacing.three, borderRadius: 12, gap: Spacing.two },
  userHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  userInfo: { flex: 1, gap: 2 },
  meta: { fontSize: 13 },
  actionRow: { flexDirection: 'row', gap: Spacing.two },
  smallBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 8,
    backgroundColor: '#E0E1E6',
  },
  smallBtnText: { fontSize: 13, fontWeight: '600', color: '#111111' },
  deleteBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 8,
    backgroundColor: '#FDECEA',
  },
  deleteBtnText: { fontSize: 13, fontWeight: '600', color: '#C62828' },
  resetRow: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center' },
  input: {
    flex: 1,
    borderRadius: 8,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 14,
  },
  confirmBtn: {
    backgroundColor: '#C62828',
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: 8,
  },
  confirmBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  sectionTop: { marginTop: Spacing.two },
  assignRow: { padding: Spacing.three, borderRadius: 12 },
});
