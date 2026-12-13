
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

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const { updateName } = useProfile();

  useEffect(() => {
    async function restoreSession() {
    try {
        const token = await getAuthToken();

        if (!token) {
        await AsyncStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
        return;
        }

        // Validasi token langsung ke backend
        const currentUser = await getCurrentUser(token);

        // Simpan data terbaru dari server
        await AsyncStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify(currentUser)
        );

        setUser(currentUser);
        await updateName(currentUser.name);

    } catch (error) {
        console.log("Sesi tidak valid:", error);

        // Hapus sesi jika token tidak valid
        await logoutUser();
        await AsyncStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);

    } finally {
        setIsAuthLoading(false);
    }
    }

    restoreSession();
  }, []);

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
    await logoutUser();
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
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
