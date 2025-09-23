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

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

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

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t("common.error"), t("validation.emailAndPasswordRequired"));
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(t("common.error"), t("validation.invalidEmail"));
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password);

      if (result.success) {
        router.replace("/");
      } else {
        const errorKey = result.error ? mapErrorToLocaleKey(result.error) : 'validation.invalidCredentials';
        Alert.alert(t("auth.loginFailed"), t(errorKey));
      }
    } catch (error) {
      Alert.alert(t("common.error"), t("errors.loginError"));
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
            <Text style={styles.title}>ARGO</Text>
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
            <Text style={styles.label}>{t("auth.password")}</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder={t("auth.passwordPlaceholder")}
              placeholderTextColor={Colors.gray400}
              secureTextEntry
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.loginButtonText}>{t("auth.login")}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("auth.noAccount")}</Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.signupLink}>{t("auth.register")}</Text>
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
    marginTop: 60,
    marginBottom: 40,
    alignItems: "center",
  },
  title: {
    ...Typography.h1,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.gray600,
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: Spacing.xl,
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
  loginButton: {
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
  loginButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xxl,
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.gray600,
    marginRight: Spacing.sm,
  },
  signupLink: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: "600",
  },
});
