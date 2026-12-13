import { useState } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "../../context/ThemeContext";
import { useTransactions } from "../../context/TransactionContext";
import type { TransactionType } from "../../types/transaction";

const categories = {
  income: ["Gaji", "Uang Saku", "Bonus", "Lainnya"],
  expense: ["Makanan", "Transportasi", "Belanja", "Tagihan", "Lainnya"],
};

const payments = ["Tunai", "Transfer Bank", "E-Wallet"];

export default function AddTransactionScreen() {
  const { addTransaction } = useTransactions();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    card: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#0F172A",
    subtitle: isDark ? "#94A3B8" : "#64748B",
    label: isDark ? "#CBD5E1" : "#334155",
    border: isDark ? "#334155" : "#E2E8F0",
    inputText: isDark ? "#F8FAFC" : "#0F172A",
    placeholder: isDark ? "#64748B" : "#94A3B8",
    inactiveButton: isDark ? "#1E293B" : "#FFFFFF",
    inactiveText: isDark ? "#CBD5E1" : "#64748B",
    activeIncome: isDark ? "#14532D" : "#DCFCE7",
    activeExpense: isDark ? "#7F1D1D" : "#FEE2E2",
    activeCategory: isDark ? "#14532D" : "#DCFCE7",
    incomeText: isDark ? "#86EFAC" : "#15803D",
    expenseText: isDark ? "#FCA5A5" : "#B91C1C",
  };

  const styles = createStyles(colors);

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [payment, setPayment] = useState("Tunai");
  const [note, setNote] = useState("");


  const handleSave = async () => {
    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert("Nominal tidak valid", "Masukkan nominal lebih dari nol.");
      return;
    }

    if (!category) {
      Alert.alert(
        "Kategori belum dipilih",
        "Silakan pilih kategori transaksi."
      );
      return;
    }

    // Format tanggal menjadi YYYY-MM-DD
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    const transactionDate = `${year}-${month}-${day}`;

    const newTransaction = {
      id: Date.now().toString(),
      type,
      amount: numericAmount,
      category,
      payment,
      note: note.trim(),
      date: transactionDate,
    };

    try {
      await addTransaction(newTransaction);

      Alert.alert(
        "Berhasil!",
        `Transaksi ${type === "income" ? "pemasukan" : "pengeluaran"} sebesar Rp${numericAmount.toLocaleString("id-ID")} berhasil disimpan.`
      );

      setAmount("");
      setCategory("");
      setPayment("Tunai");
      setNote("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan transaksi.";

      Alert.alert("Gagal menyimpan transaksi", message);
    }
  };


  return (
    <View style={styles.screen}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Tambah Transaksi</Text>

        <Text style={styles.subtitle}>
          Catat setiap uang yang masuk dan keluar.
        </Text>

        <Text style={styles.label}>Jenis Transaksi</Text>

        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "income" && styles.incomeActive,
            ]}
            onPress={() => {
              setType("income");
              setCategory("");
            }}
          >
            <Text
              style={[
                styles.typeText,
                type === "income" && styles.incomeActiveText,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "expense" && styles.expenseActive,
            ]}
            onPress={() => {
              setType("expense");
              setCategory("");
            }}
          >
            <Text
              style={[
                styles.typeText,
                type === "expense" && styles.expenseActiveText,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Nominal</Text>

        <View style={styles.amountContainer}>
          <Text style={styles.currency}>Rp</Text>

          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={colors.placeholder}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <Text style={styles.label}>Kategori</Text>

        <View style={styles.categoryContainer}>
          {categories[type].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                category === item && styles.categoryActive,
              ]}
              onPress={() => setCategory(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.categoryActiveText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Metode Pembayaran</Text>

        <View style={styles.categoryContainer}>
          {payments.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                payment === item && styles.categoryActive,
              ]}
              onPress={() => setPayment(item)}
            >
              <Text
                style={[
                  styles.categoryText,
                  payment === item && styles.categoryActiveText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Catatan (Opsional)</Text>

        <TextInput
          style={styles.noteInput}
          placeholder="Contoh: Makan siang bersama teman"
          placeholderTextColor={colors.placeholder}
          value={note}
          onChangeText={setNote}
          multiline
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Simpan Transaksi</Text>
        </TouchableOpacity>

        <View style={{ height: 35 }} />
      </ScrollView>
    </View>
  );
}

function createStyles(colors: {
  background: string;
  card: string;
  text: string;
  subtitle: string;
  label: string;
  border: string;
  inputText: string;
  placeholder: string;
  inactiveButton: string;
  inactiveText: string;
  activeIncome: string;
  activeExpense: string;
  activeCategory: string;
  incomeText: string;
  expenseText: string;
}) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

    container: {
      flex: 1,
    },

    content: {
      padding: 22,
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

    label: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.label,
      marginBottom: 10,
      marginTop: 18,
    },

    typeContainer: {
      flexDirection: "row",
      gap: 10,
    },

    typeButton: {
      flex: 1,
      padding: 15,
      borderRadius: 12,
      backgroundColor: colors.inactiveButton,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },

    incomeActive: {
      backgroundColor: colors.activeIncome,
      borderColor: "#16A34A",
    },

    expenseActive: {
      backgroundColor: colors.activeExpense,
      borderColor: "#DC2626",
    },

    typeText: {
      color: colors.inactiveText,
      fontWeight: "600",
    },

    incomeActiveText: {
      color: colors.incomeText,
      fontWeight: "700",
    },

    expenseActiveText: {
      color: colors.expenseText,
      fontWeight: "700",
    },

    amountContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 12,
      paddingHorizontal: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    currency: {
      fontSize: 20,
      fontWeight: "700",
      color: "#16A34A",
    },

    amountInput: {
      flex: 1,
      fontSize: 25,
      fontWeight: "700",
      padding: 15,
      color: colors.inputText,
    },

    categoryContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 9,
    },

    categoryButton: {
      paddingVertical: 12,
      paddingHorizontal: 15,
      borderRadius: 10,
      backgroundColor: colors.inactiveButton,
      borderWidth: 1,
      borderColor: colors.border,
    },

    categoryActive: {
      backgroundColor: colors.activeCategory,
      borderColor: "#16A34A",
    },

    categoryText: {
      color: colors.inactiveText,
      fontWeight: "600",
      fontSize: 12,
    },

    categoryActiveText: {
      color: colors.incomeText,
      fontWeight: "700",
    },

    noteInput: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      minHeight: 90,
      textAlignVertical: "top",
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.inputText,
    },

    saveButton: {
      backgroundColor: "#16A34A",
      borderRadius: 13,
      padding: 17,
      alignItems: "center",
      marginTop: 28,
    },

    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "700",
    },
  });
}
