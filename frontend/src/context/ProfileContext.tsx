import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

type ProfileContextType = {
  name: string;
  updateName: (newName: string) => Promise<void>;
  isLoading: boolean;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const PROFILE_STORAGE_KEY = "@dompetin_profile_name";

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [name, setName] = useState("Pengguna Dompetin");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const savedName = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);

        if (savedName) {
          setName(savedName);
        }
      } catch (error) {
        console.log("Gagal memuat profil:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function updateName(newName: string) {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, newName);
    setName(newName);
  }

  return (
    <ProfileContext.Provider
      value={{
        name,
        updateName,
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
