import { router } from "expo-router";
import { ArrowLeft, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { useProfile } from "../context/ProfileContext";

const GREEN = "#16A34A";

export default function EditProfileScreen() {
  const { name, updateName, isLoading } = useProfile();
  const [newName, setNewName] = useState(name);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!isLoading) {
      setNewName(name);
    }
  }, [name, isLoading]);

  async function handleSave() {
    const trimmedName = newName.trim();

    if (!trimmedName) {
      Alert.alert("Perhatian", "Nama tidak boleh kosong.");
      return;
    }

    if (trimmedName.length < 3) {
      Alert.alert("Perhatian", "Nama minimal 3 karakter.");
      return;
    }

    try {
      setSaving(true);

      await updateName(trimmedName);

      Alert.alert("Berhasil", "Nama profil berhasil diperbarui.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Gagal", "Tidak dapat menyimpan perubahan profil.");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Memuat profil...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={23} color="#0F172A" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Edit Profil</Text>
      </View>

      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <UserRound size={42} color={GREEN} />
        </View>

        <Text style={styles.avatarLabel}>Informasi Pengguna</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Nama Pengguna</Text>

        <TextInput
          style={styles.input}
          value={newName}
          onChangeText={setNewName}
          placeholder="Masukkan nama kamu"
          placeholderTextColor="#94A3B8"
          maxLength={40}
          autoCapitalize="words"
        />

        <Text style={styles.helper}>
          Nama ini akan ditampilkan pada halaman profil Dompetin.
        </Text>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    color: "#64748B",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0F172A",
    marginLeft: 15,
  },
  avatarContainer: {
    alignItems: "center",
    marginTop: 25,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarLabel: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 12,
  },
  form: {
    marginHorizontal: 20,
    marginTop: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 10,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },
  helper: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 9,
  },
  saveButton: {
    height: 52,
    backgroundColor: GREEN,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
