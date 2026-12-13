
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import { useTransactions } from "../context/TransactionContext";
import { useTheme } from "../context/ThemeContext";
import type { TransactionType } from "../types/transaction";

const categories = {
  income: ["Gaji", "Uang Saku", "Bonus", "Lainnya"],
  expense: ["Makanan", "Transportasi", "Belanja", "Tagihan", "Lainnya"],
};

const payments = ["Tunai", "Transfer Bank", "E-Wallet"];

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { transactions, updateTransaction } = useTransactions();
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
    inactiveText: isDark ? "#CBD5E1" : "#64748B",
    activeCategory: isDark ? "#14532D" : "#DCFCE7",
    activeText: isDark ? "#86EFAC" : "#15803D",
    activeExpense: isDark ? "#7F1D1D" : "#FEE2E2",
    expenseText: isDark ? "#FCA5A5" : "#B91C1C",
  };

  const styles = createStyles(colors);

  const transaction = transactions.find((item) => item.id === id);

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [payment, setPayment] = useState("Tunai");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setCategory(transaction.category);
      setPayment(transaction.payment);
      setNote(transaction.note);
    }
  }, [transaction]);

  const handleUpdate = async () => {
    const numericAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert(
        "Nominal tidak valid",
        "Masukkan nominal lebih dari nol."
      );
      return;
    }

    if (!category) {
      Alert.alert(
        "Kategori belum dipilih",
        "Silakan pilih kategori transaksi."
      );
      return;
    }

    if (!transaction) {
      Alert.alert("Gagal", "Transaksi tidak ditemukan.");
      return;
    }

    const updatedTransaction = {
      ...transaction,
      type,
      amount: numericAmount,
      category,
      payment,
      note: note.trim(),
    };

    try {
      await updateTransaction(updatedTransaction);

      Alert.alert(
        "Berhasil!",
        "Transaksi berhasil diperbarui.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal memperbarui transaksi.";

      Alert.alert("Gagal memperbarui transaksi", message);
    }
  };

  if (!transaction) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          Transaksi tidak ditemukan
        </Text>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => router.back()}
        >
          <Text style={styles.saveButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Edit Transaksi</Text>

      <Text style={styles.subtitle}>
        Perbarui informasi transaksi kamu.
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
        onPress={handleUpdate}
        activeOpacity={0.8}
      >
        <Text style={styles.saveButtonText}>
          Simpan Perubahan
        </Text>
      </TouchableOpacity>

      <View style={{ height: 35 }} />
    </ScrollView>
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
  inactiveText: string;
  activeCategory: string;
  activeText: string;
  activeExpense: string;
  expenseText: string;
}) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      backgroundColor: colors.card,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },

    incomeActive: {
      backgroundColor: colors.activeCategory,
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
      color: colors.activeText,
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
      backgroundColor: colors.card,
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
      color: colors.activeText,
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

    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
      padding: 22,
    },

    emptyTitle: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 15,
    },
  });
}
