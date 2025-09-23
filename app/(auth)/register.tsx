import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Spacing, Typography } from "../../constants";
import { useAuth } from "../../contexts/AuthContext";
import { t } from "../../locales";
import { mapErrorToLocaleKey } from "../../utils/errorMapping";

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (text.length > 0 && !validateEmail(text)) {
      setEmailError(t("validation.invalidEmail"));
    } else {
      setEmailError("");
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (text.length > 0 && text.length < 8) {
      setPasswordError(t("validation.passwordMinLength"));
    } else {
      setPasswordError("");
    }

    if (confirmPassword && text !== confirmPassword) {
      setConfirmPasswordError(t("validation.passwordMismatch"));
    } else if (confirmPassword) {
      setConfirmPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    if (text.length > 0 && password !== text) {
      setConfirmPasswordError(t("validation.passwordMismatch"));
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !username || !confirmPassword) {
      Alert.alert(t("common.error"), t("validation.allFieldsRequired"));
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(t("common.error"), t("validation.invalidEmail"));
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(t("common.error"), t("validation.passwordMismatch"));
      return;
    }

    if (password.length < 8) {
      Alert.alert(t("common.error"), t("validation.passwordMinLength"));
      return;
    }

    setLoading(true);
    try {
      const result = await register(email, password, username);

      if (result.success) {
        Alert.alert(
          t("auth.registerSuccess"),
          t("auth.registerSuccessMessage"),
          [
            {
              text: t("common.confirm"),
              onPress: () =>
                router.push({
                  pathname: "/(auth)/verify-email",
                  params: { email },
                }),
            },
          ]
        );
      } else {
        const errorKey = result.error ? mapErrorToLocaleKey(result.error) : 'errors.registerError';
        Alert.alert(t("auth.registerFailed"), t(errorKey));
      }
    } catch (error) {
      Alert.alert(t("common.error"), t("errors.registerError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>{t("auth.register")}</Text>
            <Text style={styles.subtitle}>{t("messages.helpOthers")}</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.email")}</Text>
              <TextInput
                style={[styles.input, emailError ? styles.inputError : null]}
                value={email}
                onChangeText={handleEmailChange}
                placeholder={t("auth.emailPlaceholder")}
                placeholderTextColor={Colors.gray400}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
              {emailError ? (
                <Text style={styles.errorText}>{emailError}</Text>
              ) : null}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.username")}</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder={t("auth.usernamePlaceholder")}
                placeholderTextColor={Colors.gray400}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.password")}</Text>
              <TextInput
                style={[styles.input, passwordError ? styles.inputError : null]}
                value={password}
                onChangeText={handlePasswordChange}
                placeholder={t("auth.passwordPlaceholder")}
                placeholderTextColor={Colors.gray400}
                secureTextEntry
                editable={!loading}
              />
              {passwordError ? (
                <Text style={styles.errorText}>{passwordError}</Text>
              ) : null}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.confirmPassword")}</Text>
              <TextInput
                style={[
                  styles.input,
                  confirmPasswordError ? styles.inputError : null,
                ]}
                value={confirmPassword}
                onChangeText={handleConfirmPasswordChange}
                placeholder={t("auth.confirmPasswordPlaceholder")}
                placeholderTextColor={Colors.gray400}
                secureTextEntry
                editable={!loading}
              />
              {confirmPasswordError ? (
                <Text style={styles.errorText}>{confirmPasswordError}</Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={[styles.registerButton, loading && styles.disabledButton]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.registerButtonText}>
                  {t("auth.register")}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {t("auth.alreadyHaveAccount")}
              </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.loginLink}>{t("auth.login")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  scrollContainer: {
    minHeight: '100%',
    paddingBottom: 40,
  },
  header: {
    marginTop: 40,
    marginBottom: 30,
    alignItems: "center",
  },
  title: {
    ...Typography.h2,
    color: Colors.gray900,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.gray600,
  },
  form: {
    flex: 1,
    paddingBottom: 20,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.gray700,
    marginBottom: Spacing.sm,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingTop: 0,
    paddingBottom: 0,
    ...Typography.body,
    color: Colors.gray900,
    textAlignVertical: "center",
    includeFontPadding: false,
    lineHeight: undefined,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    ...Typography.captionSmall,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  registerButton: {
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xl,
  },
  disabledButton: {
    opacity: 0.5,
  },
  registerButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xxl,
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.gray600,
    marginRight: Spacing.sm,
  },
  loginLink: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: "600",
  },
});
