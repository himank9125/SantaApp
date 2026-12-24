import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { useTheme } from "@/hooks/use-theme";
import type { ProfilePictureAsset } from "@/types/auth";

export default function RegisterScreen() {
  const { register } = useAuth();
  const theme = useTheme();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [teamName, setTeamName] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [profilePicture, setProfilePicture] =
    useState<ProfilePictureAsset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pickImage() {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError(
        "Photo library permission is needed to choose a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    const filename =
      asset.fileName || asset.uri.split("/").pop() || "profile.jpg";
    const extension = filename.split(".").pop()?.toLowerCase();
    const mimeType =
      asset.mimeType || (extension === "png" ? "image/png" : "image/jpeg");

    setProfilePicture({
      uri: asset.uri,
      name: filename,
      type: mimeType,
    });
  }

  async function handleRegister() {
    setError(null);
    if (
      !profilePicture ||
      !name.trim() ||
      !email.trim() ||
      !password ||
      !teamName.trim()
    ) {
      setError(
        "Profile photo, name, email, password, and team name are required.",
      );
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        teamName,
        wishlist,
        profilePicture,
      });
    } catch (err) {
      console.log("errrr", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to register. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <View style={styles.header}>
                <ThemedText style={styles.brandTag}>SECRET SANTA</ThemedText>
                <ThemedText type="title" style={styles.title}>
                  Create account
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  Join your team&apos;s Secret Santa exchange and add your
                  wishlist.
                </ThemedText>
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <ThemedText style={styles.errorText}>{error}</ThemedText>
                </View>
              ) : null}

              <Pressable
                style={[
                  styles.avatarPicker,
                  { backgroundColor: theme.backgroundElement },
                ]}
                onPress={pickImage}
                disabled={isSubmitting}
              >
                {profilePicture ? (
                  <Image
                    source={{ uri: profilePicture.uri }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <ThemedText style={styles.avatarPlaceholder}>+</ThemedText>
                )}
                <View style={styles.avatarTextWrap}>
                  <ThemedText type="smallBold">
                    {profilePicture
                      ? "Change profile photo"
                      : "Add profile photo"}
                  </ThemedText>
                  {/* <ThemedText
                    themeColor="textSecondary"
                    style={styles.avatarHint}
                  >
                    Required — helps your team recognize you
                  </ThemedText> */}
                </View>
              </Pressable>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Full name</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  placeholder="Alice Smith"
                  placeholderTextColor={theme.textSecondary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  editable={!isSubmitting}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Email</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  placeholder="alice@office.com"
                  placeholderTextColor={theme.textSecondary}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  editable={!isSubmitting}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Password</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  placeholder="At least 6 characters"
                  placeholderTextColor={theme.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  editable={!isSubmitting}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Team name</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  placeholder="Engineering"
                  placeholderTextColor={theme.textSecondary}
                  value={teamName}
                  onChangeText={setTeamName}
                  editable={!isSubmitting}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold">Wishlist (Optional)</ThemedText>
                <TextInput
                  style={[
                    styles.input,
                    styles.multilineInput,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                    },
                  ]}
                  placeholder="Coffee mug, cozy socks, book voucher..."
                  placeholderTextColor={theme.textSecondary}
                  value={wishlist}
                  onChangeText={setWishlist}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  editable={!isSubmitting}
                />
              </View>

              <Pressable
                style={[
                  styles.primaryButton,
                  isSubmitting && styles.buttonDisabled,
                ]}
                onPress={handleRegister}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <ThemedText style={styles.primaryButtonText}>
                    Register
                  </ThemedText>
                )}
              </Pressable>

              <View style={styles.footerRow}>
                <ThemedText themeColor="textSecondary">
                  Already registered?{" "}
                </ThemedText>
                <Link href="/login" asChild>
                  <Pressable disabled={isSubmitting}>
                    <ThemedText style={styles.linkText}>Sign in</ThemedText>
                  </Pressable>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.four,
  },
  card: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  header: {
    gap: Spacing.one,
    marginBottom: Spacing.one,
  },
  brandTag: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#C62828",
  },
  title: {
    fontSize: 32,
  },
  errorBox: {
    backgroundColor: "#FDECEA",
    borderLeftWidth: 3,
    borderLeftColor: "#C62828",
    padding: Spacing.three,
    borderRadius: 8,
  },
  errorText: {
    color: "#B71C1C",
    fontSize: 14,
  },
  avatarPicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 12,
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#C62828",
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 54,
    overflow: "hidden",
  },
  avatarTextWrap: {
    flex: 1,
    gap: 2,
  },
  avatarHint: {
    fontSize: 13,
  },
  fieldGroup: {
    gap: Spacing.one,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 84,
  },
  primaryButton: {
    marginTop: Spacing.two,
    backgroundColor: "#C62828",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  footerRow: {
    marginTop: Spacing.two,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    color: "#C62828",
    fontWeight: "600",
  },
});
