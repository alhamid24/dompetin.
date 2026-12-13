
import React, { useEffect } from "react";
import {
  useRouter,
  useSegments,
  useRootNavigationState,
} from "expo-router";

import { useAuth } from "../context/AuthContext";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isAuthLoading } = useAuth();

  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (isAuthLoading || !navigationState?.key) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [
    isAuthenticated,
    isAuthLoading,
    segments,
    navigationState?.key,
    router,
  ]);

  return <>{children}</>;
}
