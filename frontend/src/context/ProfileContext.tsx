
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type ProfileContextType = {
  name: string;
  updateName: (newName: string) => Promise<void>;
  resetName: () => Promise<void>;
  isLoading: boolean;
};

const ProfileContext = createContext<ProfileContextType | undefined>(
  undefined
);

const PROFILE_STORAGE_KEY = "@dompetin_profile_name";
const DEFAULT_PROFILE_NAME = "Pengguna Dompetin";

export function ProfileProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [name, setName] = useState(DEFAULT_PROFILE_NAME);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const savedName = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);

        if (isMounted && savedName) {
          setName(savedName);
        }
      } catch (error) {
        console.log("Gagal memuat profil:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateName = useCallback(async (newName: string) => {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, newName);
    setName(newName);
  }, []);

  const resetName = useCallback(async () => {
    await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
    setName(DEFAULT_PROFILE_NAME);
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        name,
        updateName,
        resetName,
        isLoading,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile harus digunakan di dalam ProfileProvider");
  }

  return context;
}
