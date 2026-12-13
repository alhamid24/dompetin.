
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  AuthUser,
  loginUser,
  registerUser,
  getAuthToken,
  logoutUser,
  getCurrentUser,
} from "../services/auth.service";

import { ApiError } from "../services/api";
import { useProfile } from "./ProfileContext";

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type AuthContextType = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "@dompetin_auth_user";
const DEFAULT_PROFILE_NAME = "Pengguna Dompetin";

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const { updateName, resetName } = useProfile();

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const token = await getAuthToken();

        if (!token) {
          await AsyncStorage.removeItem(USER_STORAGE_KEY);
          await resetName();

          if (isMounted) {
            setUser(null);
          }

          return;
        }

        try {
          const currentUser = await getCurrentUser(token);

          await AsyncStorage.setItem(
            USER_STORAGE_KEY,
            JSON.stringify(currentUser)
          );

          await updateName(currentUser.name);

          if (isMounted) {
            setUser(currentUser);
          }
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            await logoutUser();
            await AsyncStorage.removeItem(USER_STORAGE_KEY);
            await resetName();

            if (isMounted) {
              setUser(null);
            }

            return;
          }

          // Jika server atau jaringan bermasalah,
          // coba gunakan data akun terakhir yang tersimpan.
          const savedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);

          if (savedUser) {
            const parsedUser: unknown = JSON.parse(savedUser);

            if (
              typeof parsedUser === "object" &&
              parsedUser !== null &&
              "id" in parsedUser &&
              "name" in parsedUser &&
              "email" in parsedUser &&
              typeof parsedUser.id === "string" &&
              typeof parsedUser.name === "string" &&
              typeof parsedUser.email === "string"
            ) {
              await updateName(parsedUser.name);

              if (isMounted) {
                setUser(parsedUser as AuthUser);
              }

              return;
            }
          }

          if (isMounted) {
            setUser(null);
          }

          await resetName();
        }
      } catch (error) {
        console.log("Gagal memulihkan sesi:", error);

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [resetName, updateName]);

  async function saveSession(authUser: AuthUser) {
    await AsyncStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(authUser)
    );

    setUser(authUser);
    await updateName(authUser.name);
  }

  async function signIn(input: LoginInput) {
    const result = await loginUser(input);
    await saveSession(result.user);
  }

  async function signUp(input: RegisterInput) {
    const result = await registerUser(input);
    await saveSession(result.user);
  }

  async function signOut() {
    try {
      await logoutUser();
    } finally {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      await resetName();
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isAuthLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
