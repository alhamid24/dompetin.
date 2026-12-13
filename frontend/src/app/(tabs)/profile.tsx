
import { router } from "expo-router";
import { useProfile } from "../../context/ProfileContext";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  ChevronRight,
  Info,
  LogOut,
  Moon,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react-native";

const GREEN = "#16A34A";

export default function ProfileScreen() {
  const { name } = useProfile();
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();

  const isDark = theme === "dark";

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#0F172A",
    subtitle: isDark ? "#94A3B8" : "#64748B",
    separator: isDark ? "#334155" : "#F1F5F9",
    iconBackground: isDark ? "#14532D" : "#DCFCE7",
  };

  const styles = createStyles(colors);

  const showInfo = (title: string) => {
    Alert.alert(
      title,
      "Fitur ini akan kita kembangkan pada tahap berikutnya."
    );
  };

  const showThemeOptions = () => {
    Alert.alert("Tema Aplikasi", "Pilih tampilan yang kamu inginkan.", [
      {
        text: "Light Mode",
        onPress: () => setTheme("light"),
      },
      {
        text: "Dark Mode",
        onPress: () => setTheme("dark"),
      },
      {
        text: "Batal",
        style: "cancel",
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert(
      "Keluar dari Dompetin",
      "Apakah kamu yakin ingin keluar dari akun ini?",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut();
              // AuthGuard akan mengarahkan pengguna ke halaman Login.
            } catch (error) {
              Alert.alert(
                "Gagal Keluar",
                error instanceof Error
                  ? error.message
                  : "Terjadi kesalahan saat keluar dari akun."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Profil</Text>
        <Text style={styles.subtitle}>
          Kelola akun dan preferensi Dompetin kamu.
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <UserRound size={36} color={GREEN} />
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.name}>
            {user?.name || name || "Pengguna Dompetin"}
          </Text>

          <Text style={styles.email}>
            {user?.email || "Email tidak tersedia"}
          </Text>

          <View style={styles.status}>
            <ShieldCheck size={14} color={GREEN} />
            <Text style={styles.statusText}>Akun terhubung</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>AKUN</Text>

      <View style={styles.menuCard}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/edit-profile")}
        >
          <View style={styles.iconContainer}>
            <UserRound size={21} color={GREEN} />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>Informasi Profil</Text>
            <Text style={styles.menuSubtitle}>Ubah nama pengguna</Text>
          </View>

          <ChevronRight size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>PREFERENSI</Text>

      <View style={styles.menuCard}>
        <TouchableOpacity style={styles.menuItem} onPress={showThemeOptions}>
          <View style={styles.iconContainer}>
            <Moon size={21} color={GREEN} />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>Tema Aplikasi</Text>
            <Text style={styles.menuSubtitle}>
              {isDark ? "Dark Mode" : "Light Mode"}
            </Text>
          </View>

          <ChevronRight size={20} color="#94A3B8" />
        </TouchableOpacity>

        <View style={styles.separator} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => showInfo("Mata Uang")}
        >
          <View style={styles.iconContainer}>
            <Wallet size={21} color={GREEN} />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>Mata Uang</Text>
            <Text style={styles.menuSubtitle}>Rupiah (IDR)</Text>
          </View>

          <ChevronRight size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>LAINNYA</Text>

      <View style={styles.menuCard}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => showInfo("Tentang Dompetin")}
        >
          <View style={styles.iconContainer}>
            <Info size={21} color={GREEN} />
          </View>

          <View style={styles.menuText}>
            <Text style={styles.menuTitle}>Tentang Dompetin</Text>
            <Text style={styles.menuSubtitle}>Informasi aplikasi</Text>
          </View>

          <ChevronRight size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <LogOut size={19} color="#DC2626" />
        <Text style={styles.logoutText}>Keluar</Text>
      </TouchableOpacity>

      <Text style={styles.version}>DOMPETIN VERSION 1.0.0</Text>
    </ScrollView>
  );
}

function createStyles(colors: {
  background: string;
  card: string;
  text: string;
  subtitle: string;
  separator: string;
  iconBackground: string;
}) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 24,
      paddingBottom: 20,
    },
    title: {
      fontSize: 27,
      fontWeight: "bold",
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.subtitle,
      marginTop: 5,
    },
    profileCard: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      padding: 20,
      borderRadius: 18,
      flexDirection: "row",
      alignItems: "center",
      elevation: 2,
    },
    avatar: {
      width: 66,
      height: 66,
      borderRadius: 33,
      backgroundColor: colors.iconBackground,
      justifyContent: "center",
      alignItems: "center",
    },
    profileInfo: {
      marginLeft: 15,
      flex: 1,
    },
    name: {
      fontSize: 17,
      fontWeight: "bold",
      color: colors.text,
    },
    email: {
      fontSize: 13,
      color: colors.subtitle,
      marginTop: 4,
    },
    status: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 7,
      gap: 5,
    },
    statusText: {
      fontSize: 12,
      color: GREEN,
      fontWeight: "600",
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "bold",
      color: colors.subtitle,
      marginHorizontal: 22,
      marginTop: 27,
      marginBottom: 10,
      letterSpacing: 1,
    },
    menuCard: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      borderRadius: 15,
      paddingHorizontal: 15,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 16,
    },
    iconContainer: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.iconBackground,
      justifyContent: "center",
      alignItems: "center",
    },
    menuText: {
      flex: 1,
      marginLeft: 13,
    },
    menuTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    menuSubtitle: {
      fontSize: 12,
      color: colors.subtitle,
      marginTop: 4,
    },
    separator: {
      height: 1,
      backgroundColor: colors.separator,
    },
    logoutButton: {
      marginHorizontal: 20,
      marginTop: 28,
      backgroundColor: "#FEE2E2",
      borderRadius: 13,
      padding: 15,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 9,
    },
    logoutText: {
      color: "#DC2626",
      fontWeight: "bold",
      fontSize: 14,
    },
    version: {
      textAlign: "center",
      color: colors.subtitle,
      fontSize: 11,
      marginTop: 25,
      marginBottom: 35,
      letterSpacing: 1,
    },
  });
}