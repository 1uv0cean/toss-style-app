import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { verifyEmail, resendVerificationCode } = useAuth();
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (!verificationCode) {
      Alert.alert(t("common.error"), t("validation.required"));
      return;
    }

    if (verificationCode.length !== 6) {
      Alert.alert(t("common.error"), t("auth.invalidVerificationCode"));
      return;
    }

    setLoading(true);
    try {
      const result = await verifyEmail(email, verificationCode);

      if (result.success) {
        Alert.alert(
          t("auth.verificationSuccess"),
          t("auth.verificationSuccessMessage"),
          [
            {
              text: t("common.confirm"),
              onPress: () => router.replace("/(auth)/login"),
            },
          ]
        );
      } else {
        const errorKey = result.error ? mapErrorToLocaleKey(result.error) : 'auth.verificationFailed';
        Alert.alert(t("auth.verificationFailedTitle"), t(errorKey));
      }
    } catch (error) {
      Alert.alert(t("auth.verificationFailedTitle"), t("auth.verificationFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    try {
      const result = await resendVerificationCode(email);

      if (result.success) {
        Alert.alert(t("common.success"), t("auth.verificationCodeResent"));
      } else {
        const errorKey = result.error ? mapErrorToLocaleKey(result.error) : 'auth.resendFailed';
        Alert.alert(t("common.error"), t(errorKey));
      }
    } catch (error) {
      Alert.alert(t("common.error"), t("auth.resendFailed"));
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t("auth.verifyEmail")}</Text>
          <Text style={styles.subtitle}>
            {t("auth.verificationCodeSent")} {email}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t("auth.verificationCode")}</Text>
            <TextInput
              style={styles.input}
              value={verificationCode}
              onChangeText={setVerificationCode}
              placeholder={t("auth.enterVerificationCode")}
              placeholderTextColor={Colors.gray400}
              keyboardType="numeric"
              maxLength={6}
              editable={!loading}
              autoFocus
            />
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, loading && styles.disabledButton]}
            onPress={handleVerify}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.verifyButtonText}>{t("auth.verify")}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("auth.didNotReceiveCode")}</Text>
            <TouchableOpacity onPress={handleResendCode} disabled={resending}>
              <Text
                style={[styles.resendLink, resending && styles.disabledText]}
              >
                {resending ? t("common.loading") : t("auth.resendCode")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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
  header: {
    marginTop: 60,
    marginBottom: 40,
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
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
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
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    lineHeight: undefined,
    fontSize: 20,
    letterSpacing: 4,
  },
  verifyButton: {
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
  verifyButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xxl,
    flexWrap: "wrap",
  },
  footerText: {
    ...Typography.bodySmall,
    color: Colors.gray600,
    marginRight: Spacing.sm,
  },
  resendLink: {
    ...Typography.bodySmall,
    color: Colors.primary,
    fontWeight: "600",
  },
  disabledText: {
    color: Colors.gray400,
  },
});
