import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "../../context/AuthContext";

import { useTheme } from "../../context/ThemeContext";
import { useTransactions } from "../../context/TransactionContext";

export default function DashboardScreen() {
  const { transactions } = useTransactions();
  const { theme } = useTheme();
  const { user } = useAuth();

  const isDark = theme === "dark";

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#0F172A",
    subtitle: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    actionBackground: isDark ? "#14532D" : "#DCFCE7",
    actionText: isDark ? "#BBF7D0" : "#166534",
    transactionIcon: isDark ? "#334155" : "#F1F5F9",
    separator: isDark ? "#334155" : "#F1F5F9",
  };

  const styles = createStyles(colors);

  // Menghitung total pemasukan
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  // Menghitung total pengeluaran
  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  // Menghitung saldo
  const balance = totalIncome - totalExpense;

  // Mengubah angka menjadi format Rupiah
  const formatRupiah = (amount: number) => {
    return `Rp${amount.toLocaleString("id-ID")}`;
  };

  // Mengambil lima transaksi terbaru
  const recentTransactions = transactions.slice(0, 5);

  // Mengubah tanggal menjadi format Indonesia
  const formatDate = (date: string) => {
    const transactionDate = new Date(date);

    return transactionDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Dompetin.</Text>
            <Text style={styles.greeting}>
              Halo, {user?.name || "Pengguna"}! 👋
            </Text>
            <Text style={styles.subtitle}>Yuk, cek kondisi keuanganmu.</Text>
          </View>

          <Text style={styles.avatarText}>
            {(user?.name || "P").charAt(0).toUpperCase()}
          </Text>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Saldo</Text>
          <Text style={styles.balanceAmount}>{formatRupiah(balance)}</Text>

          <View style={styles.balanceFooter}>
            <Text style={styles.balanceCaption}>Ringkasan keuanganmu</Text>
            <Text style={styles.balanceIcon}>💳</Text>
          </View>
        </View>

        {/* Income and Expense */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>↗</Text>
            <Text style={styles.summaryLabel}>Pemasukan</Text>
            <Text style={styles.incomeAmount}>{formatRupiah(totalIncome)}</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.expenseIcon}>↘</Text>
            <Text style={styles.summaryLabel}>Pengeluaran</Text>
            <Text style={styles.expenseAmount}>
              {formatRupiah(totalExpense)}
            </Text>
          </View>
        </View>

        {/* Add Transaction */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaksi</Text>
        </View>

        <View style={styles.actionContainer}>
          <View style={styles.actionCard}>
            <Text style={styles.actionIcon}>＋</Text>
            <Text style={styles.actionText}>
              Tambah transaksi melalui menu Tambah
            </Text>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaksi Terbaru</Text>
          <Text style={styles.seeAll}>5 transaksi terakhir</Text>
        </View>

        <View style={styles.transactionList}>
          {recentTransactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Belum ada transaksi. Yuk, mulai catat keuanganmu!
              </Text>
            </View>
          ) : (
            recentTransactions.map((item) => (
              <View key={item.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  <Text style={styles.transactionEmoji}>
                    {item.category === "Makanan"
                      ? "🍔"
                      : item.category === "Transportasi"
                        ? "🚌"
                        : item.category === "Belanja"
                          ? "🛍️"
                          : item.category === "Tagihan"
                            ? "🧾"
                            : item.category === "Gaji"
                              ? "💼"
                              : item.category === "Uang Saku"
                                ? "💰"
                                : item.category === "Bonus"
                                  ? "🎁"
                                  : item.type === "income"
                                    ? "💰"
                                    : "💸"}
                  </Text>
                </View>

                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionTitle}>{item.category}</Text>
                  <Text style={styles.transactionCategory}>
                    {item.note || "Tanpa catatan"} · {formatDate(item.date)}
                  </Text>
                </View>

                <Text
                  style={
                    item.type === "income"
                      ? styles.incomeAmount
                      : styles.expenseAmount
                  }
                >
                  {item.type === "income" ? "+" : "-"}
                  {formatRupiah(item.amount)}
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

function createStyles(colors: {
  background: string;
  card: string;
  text: string;
  subtitle: string;
  border: string;
  actionBackground: string;
  actionText: string;
  transactionIcon: string;
  separator: string;
}) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingHorizontal: 22,
    },
    header: {
      marginTop: 25,
      marginBottom: 24,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    brand: {
      fontSize: 25,
      fontWeight: "800",
      color: "#15803D",
      marginBottom: 16,
    },
    greeting: {
      fontSize: 21,
      fontWeight: "700",
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.subtitle,
      marginTop: 5,
    },
    avatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.actionBackground,
      justifyContent: "center",
      alignItems: "center",
    },
    avatarText: {
      fontSize: 19,
      fontWeight: "700",
      color: "#15803D",
    },
    balanceCard: {
      backgroundColor: "#15803D",
      borderRadius: 20,
      padding: 22,
      marginBottom: 18,
    },
    balanceLabel: {
      color: "#DCFCE7",
      fontSize: 14,
    },
    balanceAmount: {
      color: "#FFFFFF",
      fontSize: 29,
      fontWeight: "800",
      marginTop: 10,
    },
    balanceFooter: {
      marginTop: 24,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    balanceCaption: {
      color: "#DCFCE7",
      fontSize: 12,
    },
    balanceIcon: {
      fontSize: 25,
    },
    summaryContainer: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 25,
    },
    summaryCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },
    summaryIcon: {
      fontSize: 22,
      color: "#16A34A",
      marginBottom: 8,
    },
    expenseIcon: {
      fontSize: 22,
      color: "#DC2626",
      marginBottom: 8,
    },
    summaryLabel: {
      color: colors.subtitle,
      fontSize: 12,
      marginBottom: 7,
    },
    incomeAmount: {
      color: "#16A34A",
      fontWeight: "700",
      fontSize: 13,
    },
    expenseAmount: {
      color: "#DC2626",
      fontWeight: "700",
      fontSize: 13,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    seeAll: {
      color: "#16A34A",
      fontSize: 12,
      fontWeight: "600",
    },
    actionContainer: {
      marginBottom: 25,
    },
    actionCard: {
      backgroundColor: colors.actionBackground,
      borderRadius: 14,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    actionIcon: {
      fontSize: 24,
      color: "#15803D",
      fontWeight: "700",
    },
    actionText: {
      color: colors.actionText,
      fontWeight: "700",
      fontSize: 14,
      flex: 1,
    },
    transactionList: {
      backgroundColor: colors.card,
      borderRadius: 16,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    transactionItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 17,
      borderBottomWidth: 1,
      borderBottomColor: colors.separator,
      gap: 12,
    },
    transactionIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: colors.transactionIcon,
      justifyContent: "center",
      alignItems: "center",
    },
    transactionEmoji: {
      fontSize: 20,
    },
    transactionInfo: {
      flex: 1,
    },
    transactionTitle: {
      fontWeight: "700",
      fontSize: 13,
      color: colors.text,
    },
    transactionCategory: {
      fontSize: 10,
      color: colors.subtitle,
      marginTop: 5,
    },
    emptyContainer: {
      padding: 22,
      alignItems: "center",
    },
    emptyText: {
      fontSize: 13,
      color: colors.subtitle,
      textAlign: "center",
    },
    bottomSpace: {
      height: 30,
    },
  });
}
