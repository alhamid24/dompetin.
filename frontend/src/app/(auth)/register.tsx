
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link, router } from "expo-router";
import { Eye, EyeOff, Wallet } from "lucide-react-native";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const GREEN = "#16A34A";

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#0F172A",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    input: isDark ? "#0F172A" : "#F8FAFC",
  };

  async function handleRegister() {
    setError("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password || !confirmPassword) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Format email tidak valid.");
      return;
    }

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      setLoading(true);

      await signUp({
        name: normalizedName,
        email: normalizedEmail,
        password,
      });

      router.replace("/(tabs)");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registrasi gagal. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Wallet color="#FFFFFF" size={32} strokeWidth={2.5} />
            </View>

            <Text style={[styles.brand, { color: colors.text }]}>
              Dompetin
            </Text>

            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Mulai kelola keuanganmu sekarang.
            </Text>
          </View>

          <View
            style={[
              styles.form,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.title, { color: colors.text }]}>
              Buat Akun
            </Text>

            <Text style={[styles.description, { color: colors.muted }]}>
              Lengkapi data berikut untuk mendaftar.
            </Text>

            <Text style={[styles.label, { color: colors.text }]}>
              Nama Lengkap
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Masukkan nama lengkap"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
              maxLength={100}
            />

            <Text style={[styles.label, { color: colors.text }]}>
              Email
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Masukkan email"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <Text style={[styles.label, { color: colors.text }]}>
              Password
            </Text>

            <View
              style={[
                styles.passwordContainer,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            >
              <TextInput
                style={[styles.passwordInput, { color: colors.text }]}
                placeholder="Minimal 8 karakter"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                {showPassword ? (
                  <EyeOff color={colors.muted} size={21} />
                ) : (
                  <Eye color={colors.muted} size={21} />
                )}
              </Pressable>
            </View>

            <Text style={[styles.label, { color: colors.text }]}>
              Konfirmasi Password
            </Text>

            <View
              style={[
                styles.passwordContainer,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            >
              <TextInput
                style={[styles.passwordInput, { color: colors.text }]}
                placeholder="Ulangi password"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <Pressable
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                hitSlop={10}
              >
                {showConfirmPassword ? (
                  <EyeOff color={colors.muted} size={21} />
                ) : (
                  <Eye color={colors.muted} size={21} />
                )}
              </Pressable>
            </View>

            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}

            <Pressable
              style={[
                styles.registerButton,
                { opacity: loading ? 0.7 : 1 },
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.registerButtonText}>
                  Daftar Sekarang
                </Text>
              )}
            </Pressable>

            <View style={styles.loginContainer}>
              <Text style={{ color: colors.muted }}>
                Sudah punya akun?{" "}
              </Text>

              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text style={styles.loginText}>Masuk</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 35,
  },
  content: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 25,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  brand: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
  },
  form: {
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
  },
  description: {
    fontSize: 13,
    marginTop: 7,
    marginBottom: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 16,
  },
  passwordContainer: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
  },
  error: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 3,
    marginBottom: 8,
  },
  registerButton: {
    height: 52,
    backgroundColor: GREEN,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
    flexWrap: "wrap",
  },
  loginText: {
    color: GREEN,
    fontWeight: "800",
  },
});
