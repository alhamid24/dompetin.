import { Picker } from "@react-native-picker/picker";
import { useState } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";
import { Pencil, Trash2 } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { useTransactions } from "../../context/TransactionContext";

export default function HistoryScreen() {
  const { transactions = [], deleteTransaction } = useTransactions();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#0F172A",
    subtitle: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    inputBackground: isDark ? "#1E293B" : "#FFFFFF",
    activeBackground: isDark ? "#14532D" : "#DCFCE7",
    softIncome: isDark ? "#123D2A" : "#F0FDF4",
    softExpense: isDark ? "#451A1A" : "#FEF2F2",
    softBalance: isDark ? "#172554" : "#EFF6FF",
    softNeutral: isDark ? "#1E293B" : "#F8FAFC",
    track: isDark ? "#334155" : "#F1F5F9",
  };

  const styles = createStyles(colors);

  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

  const [searchQuery, setSearchQuery] = useState("");

  const currentDate = new Date();

  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());

  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  // Daftar bulan
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  // Daftar tahun
  const years = Array.from(
    { length: 11 },
    (_, index) => currentDate.getFullYear() - 5 + index,
  );

  // Filter transaksi berdasarkan bulan, tahun, jenis, dan pencarian
  const filteredTransactions = transactions.filter((item) => {
    const transactionDate = new Date(item.date);

    const sameMonth = transactionDate.getMonth() === selectedMonth;

    const sameYear = transactionDate.getFullYear() === selectedYear;

    const sameType = filter === "all" || item.type === filter;

    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      item.category.toLowerCase().includes(query) ||
      item.note.toLowerCase().includes(query) ||
      item.payment.toLowerCase().includes(query);

    return sameMonth && sameYear && sameType && matchesSearch;
  });

  // Menghitung total pemasukan
  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  // Menghitung total pengeluaran
  const totalExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  // Menghitung selisih
  const difference = totalIncome - totalExpense;

  // Menghitung persentase pengeluaran
  const expensePercentage =
    totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

  // Grafik pemasukan dan pengeluaran 6 bulan terakhir
  const monthlyStats = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - (5 - index),
      1,
    );

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(item.date);

      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    const income = monthTransactions
      .filter((item) => item.type === "income")
      .reduce((total, item) => total + item.amount, 0);

    const expense = monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((total, item) => total + item.amount, 0);

    return {
      label: months[month].substring(0, 3),
      income,
      expense,
    };
  });

  // Nilai tertinggi untuk menentukan tinggi batang grafik
  const maxMonthlyAmount = Math.max(
    ...monthlyStats.map((item) => Math.max(item.income, item.expense)),
    1,
  );

  // Data pengeluaran berdasarkan kategori
  const categoryStats = Object.values(
    transactions
      .filter((item) => {
        const date = new Date(item.date);

        return (
          item.type === "expense" &&
          date.getMonth() === selectedMonth &&
          date.getFullYear() === selectedYear
        );
      })
      .reduce(
        (result, item) => {
          if (!result[item.category]) {
            result[item.category] = {
              category: item.category,
              total: 0,
            };
          }

          result[item.category].total += item.amount;

          return result;
        },
        {} as Record<string, { category: string; total: number }>,
      ),
  ).sort((a, b) => b.total - a.total);

  // Total pengeluaran seluruh kategori
  const categoryExpenseTotal = categoryStats.reduce(
    (total, item) => total + item.total,
    0,
  );

  // Format rupiah
  const formatRupiah = (amount: number) => {
    return `Rp${amount.toLocaleString("id-ID")}`;
  };

  // Format tanggal
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Fungsi edit transaksi
  function handleEdit(id: string) {
    router.push({
      pathname: "/edit-transaction",
      params: { id },
    });
  }

  // Fungsi hapus transaksi
  function handleDelete(id: string) {
    Alert.alert(
      "Hapus Transaksi",
      "Apakah kamu yakin ingin menghapus transaksi ini?",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => {
            deleteTransaction(id);
          },
        },
      ],
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Riwayat Transaksi</Text>

      <Text style={styles.subtitle}>Semua pemasukan dan pengeluaran kamu.</Text>

      {/* Pencarian transaksi */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari transaksi..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter periode */}
      <Text style={styles.filterLabel}>Periode Transaksi</Text>

      <View style={styles.pickerContainer}>
        <View style={styles.pickerWrapper}>
          <Text style={styles.pickerTitle}>Bulan</Text>

          <Picker
            selectedValue={selectedMonth}
            onValueChange={(value) => setSelectedMonth(value)}
            style={styles.picker}
          >
            {months.map((month, index) => (
              <Picker.Item key={month} label={month} value={index} />
            ))}
          </Picker>
        </View>

        <View style={styles.pickerWrapper}>
          <Text style={styles.pickerTitle}>Tahun</Text>

          <Picker
            selectedValue={selectedYear}
            onValueChange={(value) => setSelectedYear(value)}
            style={styles.picker}
          >
            {years.map((year) => (
              <Picker.Item key={year} label={year.toString()} value={year} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Filter jenis transaksi */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === "all" && styles.filterActive]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.filterTextActive,
            ]}
          >
            Semua
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "income" && styles.filterActive,
          ]}
          onPress={() => setFilter("income")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "income" && styles.filterTextActive,
            ]}
          >
            Pemasukan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === "expense" && styles.filterActive,
          ]}
          onPress={() => setFilter("expense")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "expense" && styles.filterTextActive,
            ]}
          >
            Pengeluaran
          </Text>
        </TouchableOpacity>
      </View>

      {/* Ringkasan statistik keuangan */}
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Ringkasan Keuangan</Text>

        <View style={styles.summaryGrid}>
          {/* Total pemasukan */}
          <View style={[styles.summaryCard, styles.incomeCard]}>
            <Text style={styles.summaryLabel}>Pemasukan</Text>

            <Text style={[styles.summaryAmount, { color: "#16A34A" }]}>
              {formatRupiah(totalIncome)}
            </Text>
          </View>

          {/* Total pengeluaran */}
          <View style={[styles.summaryCard, styles.expenseCard]}>
            <Text style={styles.summaryLabel}>Pengeluaran</Text>

            <Text style={[styles.summaryAmount, { color: "#DC2626" }]}>
              {formatRupiah(totalExpense)}
            </Text>
          </View>

          {/* Selisih */}
          <View style={[styles.summaryCard, styles.balanceCard]}>
            <Text style={styles.summaryLabel}>Selisih</Text>

            <Text style={styles.summaryAmount}>{formatRupiah(difference)}</Text>
          </View>

          {/* Persentase pengeluaran */}
          <View style={[styles.summaryCard, styles.percentageCard]}>
            <Text style={styles.summaryLabel}>Rasio Pengeluaran</Text>

            <Text style={styles.summaryAmount}>
              {expensePercentage.toFixed(1)}%
            </Text>
          </View>
        </View>
      </View>

      {/* Daftar transaksi */}

      {/* Grafik pemasukan dan pengeluaran */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Grafik Keuangan</Text>

        <Text style={styles.chartSubtitle}>Perbandingan 6 bulan terakhir</Text>

        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={styles.incomeDot} />
            <Text style={styles.legendText}>Pemasukan</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={styles.expenseDot} />
            <Text style={styles.legendText}>Pengeluaran</Text>
          </View>
        </View>

        {monthlyStats.map((item) => (
          <View key={item.label} style={styles.monthChart}>
            <Text style={styles.monthLabel}>{item.label}</Text>

            <View style={styles.monthBars}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.incomeBar,
                    {
                      width: `${(item.income / maxMonthlyAmount) * 100}%`,
                    },
                  ]}
                />
              </View>

              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.expenseBar,
                    {
                      width: `${(item.expense / maxMonthlyAmount) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Grafik pengeluaran berdasarkan kategori */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Pengeluaran per Kategori</Text>

        <Text style={styles.chartSubtitle}>
          {months[selectedMonth]} {selectedYear}
        </Text>

        {categoryStats.length === 0 ? (
          <Text style={styles.noChartData}>
            Belum ada data pengeluaran pada periode ini.
          </Text>
        ) : (
          categoryStats.map((item) => {
            const percentage =
              categoryExpenseTotal > 0
                ? (item.total / categoryExpenseTotal) * 100
                : 0;

            return (
              <View key={item.category} style={styles.categoryChartItem}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryChartName}>{item.category}</Text>

                  <Text style={styles.categoryChartAmount}>
                    {formatRupiah(item.total)}
                  </Text>
                </View>

                <View style={styles.barTrack}>
                  <View
                    style={[styles.categoryBar, { width: `${percentage}%` }]}
                  />
                </View>

                <Text style={styles.categoryPercentage}>
                  {percentage.toFixed(1)}% dari total pengeluaran
                </Text>
              </View>
            );
          })
        )}
      </View>

      {/* Judul daftar transaksi */}
      <Text style={styles.listTitle}>Daftar Transaksi</Text>

      {filteredTransactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📝</Text>

          <Text style={styles.emptyTitle}>Belum ada transaksi</Text>

          <Text style={styles.emptyText}>
            Transaksi yang kamu tambahkan akan muncul di sini.
          </Text>
        </View>
      ) : (
        filteredTransactions.map((item) => (
          <View key={item.id} style={styles.transactionCard}>
            <View style={styles.transactionInfo}>
              <Text style={styles.category}>{item.category}</Text>

              <Text style={styles.note}>{item.note || "Tanpa catatan"}</Text>

              <Text style={styles.date}>
                {formatDate(item.date)} • {item.payment}
              </Text>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(item.id)}
                >
                  <Pencil size={17} color="#16A34A" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Trash2 size={17} color="#DC2626" />
                </TouchableOpacity>
              </View>
            </View>

            <Text
              style={[
                styles.amount,
                item.type === "income" ? styles.income : styles.expense,
              ]}
            >
              {item.type === "income" ? "+" : "-"}
              {formatRupiah(item.amount)}
            </Text>
          </View>
        ))
      )}

      <View style={{ height: 35 }} />
    </ScrollView>
  );
}

function createStyles(colors: {
  background: string;
  card: string;
  text: string;
  subtitle: string;
  border: string;
  inputBackground: string;
  activeBackground: string;
  softIncome: string;
  softExpense: string;
  softBalance: string;
  softNeutral: string;
  track: string;
}) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    contentContainer: {
      padding: 22,
      paddingBottom: 35,
    },

    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
      marginTop: 20,
    },

    subtitle: {
      fontSize: 13,
      color: colors.subtitle,
      marginTop: 7,
      marginBottom: 25,
    },

    searchContainer: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 18,
    },

    searchInput: {
      paddingHorizontal: 15,
      paddingVertical: 14,
      fontSize: 14,
      color: colors.text,
    },

    filterLabel: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 10,
    },

    pickerContainer: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 18,
    },

    pickerWrapper: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 8,
      paddingTop: 8,
    },

    pickerTitle: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.subtitle,
      marginLeft: 8,
    },

    picker: {
      height: 50,
      width: "100%",
      color: colors.text,
    },

    filterContainer: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 20,
    },

    filterButton: {
      flex: 1,
      paddingVertical: 11,
      borderRadius: 10,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },

    filterActive: {
      backgroundColor: colors.activeBackground,
      borderColor: "#16A34A",
    },

    filterText: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.subtitle,
    },

    filterTextActive: {
      color: "#15803D",
      fontWeight: "700",
    },

    summaryContainer: {
      marginBottom: 22,
    },

    summaryTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 12,
    },

    summaryGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
    },

    summaryCard: {
      width: "48%",
      minHeight: 95,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 10,
      justifyContent: "center",
    },

    incomeCard: {
      backgroundColor: colors.softIncome,
      borderColor: colors.border,
    },

    expenseCard: {
      backgroundColor: colors.softExpense,
      borderColor: colors.border,
    },

    balanceCard: {
      backgroundColor: colors.softBalance,
      borderColor: colors.border,
    },

    percentageCard: {
      backgroundColor: colors.softNeutral,
      borderColor: colors.border,
    },

    summaryLabel: {
      fontSize: 12,
      color: colors.subtitle,
      fontWeight: "600",
      marginBottom: 8,
    },

    summaryAmount: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.text,
    },

    listTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 12,
    },

    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.card,
      padding: 30,
      borderRadius: 16,
      marginTop: 10,
    },

    emptyIcon: {
      fontSize: 40,
      marginBottom: 12,
    },

    emptyTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 8,
    },

    emptyText: {
      fontSize: 13,
      color: colors.subtitle,
      textAlign: "center",
      lineHeight: 20,
    },

    transactionCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    transactionInfo: {
      flex: 1,
      marginRight: 10,
    },

    category: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },

    note: {
      fontSize: 12,
      color: colors.subtitle,
      marginTop: 5,
    },

    date: {
      fontSize: 11,
      color: colors.subtitle,
      marginTop: 7,
    },

    amount: {
      fontSize: 14,
      fontWeight: "800",
    },

    income: {
      color: "#16A34A",
    },

    expense: {
      color: "#DC2626",
    },

    actionButtons: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 10,
    },

    editButton: {
      padding: 8,
      backgroundColor: colors.softIncome,
      borderRadius: 8,
    },

    deleteButton: {
      padding: 8,
      backgroundColor: colors.softExpense,
      borderRadius: 8,
    },

    chartContainer: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 20,
    },

    chartTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.text,
    },

    chartSubtitle: {
      fontSize: 12,
      color: colors.subtitle,
      marginTop: 5,
      marginBottom: 18,
    },

    legendContainer: {
      flexDirection: "row",
      gap: 18,
      marginBottom: 20,
    },

    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },

    incomeDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: "#16A34A",
    },

    expenseDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: "#DC2626",
    },

    legendText: {
      fontSize: 11,
      color: colors.subtitle,
    },

    monthChart: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
      gap: 12,
    },

    monthLabel: {
      width: 32,
      fontSize: 12,
      fontWeight: "700",
      color: colors.subtitle,
    },

    monthBars: {
      flex: 1,
      gap: 5,
    },

    barTrack: {
      height: 9,
      backgroundColor: colors.track,
      borderRadius: 10,
      overflow: "hidden",
    },

    incomeBar: {
      height: "100%",
      backgroundColor: "#16A34A",
      borderRadius: 10,
    },

    expenseBar: {
      height: "100%",
      backgroundColor: "#DC2626",
      borderRadius: 10,
    },

    categoryChartItem: {
      marginBottom: 18,
    },

    categoryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
      gap: 10,
    },

    categoryChartName: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.text,
      flex: 1,
    },

    categoryChartAmount: {
      fontSize: 12,
      fontWeight: "700",
      color: "#DC2626",
    },

    categoryBar: {
      height: "100%",
      backgroundColor: "#16A34A",
      borderRadius: 10,
    },

    categoryPercentage: {
      fontSize: 10,
      color: colors.subtitle,
      marginTop: 5,
    },

    noChartData: {
      fontSize: 12,
      color: colors.subtitle,
      textAlign: "center",
      paddingVertical: 20,
    },
  });
}
