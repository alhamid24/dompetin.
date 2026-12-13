
import { Stack } from "expo-router";

import AuthGuard from "../components/AuthGuard";

import { AuthProvider } from "../context/AuthContext";
import { ProfileProvider } from "../context/ProfileContext";
import { ThemeProvider } from "../context/ThemeContext";
import { TransactionProvider } from "../context/TransactionContext";

export default function RootLayout() {
  return (
    <ProfileProvider>
      <AuthProvider>
        <ThemeProvider>
          <TransactionProvider>
            <AuthGuard>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="edit-transaction" />
                <Stack.Screen name="edit-profile" />
              </Stack>
            </AuthGuard>
          </TransactionProvider>
        </ThemeProvider>
      </AuthProvider>
    </ProfileProvider>
  );
}
