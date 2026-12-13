
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { Transaction } from "../types/transaction";
import { useAuth } from "./AuthContext";

import {
  fetchTransactions as fetchTransactionsFromApi,
  createTransaction as createTransactionApi,
  editTransaction as editTransactionApi,
  removeTransaction as removeTransactionApi,
} from "../services/transaction.service";

type TransactionContextType = {
  transactions: Transaction[];
  isTransactionLoading: boolean;
  transactionError: string | null;
  refreshTransactions: () => Promise<void>;
  addTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
};

const TransactionContext = createContext<
  TransactionContextType | undefined
>(undefined);

export function TransactionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isAuthLoading } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTransactionLoading, setIsTransactionLoading] = useState(true);
  const [transactionError, setTransactionError] = useState<string | null>(
    null
  );

  // MEMUAT TRANSAKSI DARI BACKEND
  const refreshTransactions = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setTransactions([]);
      return;
    }

    setIsTransactionLoading(true);
    setTransactionError(null);

    try {
      const data = await fetchTransactionsFromApi();
      setTransactions(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal mengambil data transaksi.";

      setTransactionError(message);
      throw error;
    } finally {
      setIsTransactionLoading(false);
    }
  }, [isAuthenticated, user?.id]);

  // MEMUAT ULANG SAAT STATUS LOGIN ATAU AKUN BERUBAH
  useEffect(() => {
    let isActive = true;

    async function loadTransactions() {
      if (isAuthLoading) {
        return;
      }

      if (!isAuthenticated || !user?.id) {
        setTransactions([]);
        setTransactionError(null);
        setIsTransactionLoading(false);
        return;
      }

      setTransactions([]);
      setIsTransactionLoading(true);
      setTransactionError(null);

      try {
        const data = await fetchTransactionsFromApi();

        if (isActive) {
          setTransactions(data);
        }
      } catch (error) {
        if (isActive) {
          const message =
            error instanceof Error
              ? error.message
              : "Gagal mengambil data transaksi.";

          setTransactionError(message);
          console.error("Gagal memuat transaksi:", error);
        }
      } finally {
        if (isActive) {
          setIsTransactionLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      isActive = false;
    };
  }, [isAuthLoading, isAuthenticated, user?.id]);

  // MENAMBAHKAN TRANSAKSI KE DATABASE
  async function addTransaction(transaction: Transaction) {
    setTransactionError(null);

    try {
      const savedTransaction = await createTransactionApi(transaction);

      setTransactions((current) => [
        savedTransaction,
        ...current,
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menambahkan transaksi.";

      setTransactionError(message);
      throw error;
    }
  }

  // MENGHAPUS TRANSAKSI DARI DATABASE
  async function deleteTransaction(id: string) {
    setTransactionError(null);

    try {
      await removeTransactionApi(id);

      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== id)
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menghapus transaksi.";

      setTransactionError(message);
      throw error;
    }
  }

  // MEMPERBARUI TRANSAKSI DI DATABASE
  async function updateTransaction(
    updatedTransaction: Transaction
  ) {
    setTransactionError(null);

    try {
      const savedTransaction = await editTransactionApi(
        updatedTransaction
      );

      setTransactions((current) =>
        current.map((transaction) =>
          transaction.id === savedTransaction.id
            ? savedTransaction
            : transaction
        )
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal memperbarui transaksi.";

      setTransactionError(message);
      throw error;
    }
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        isTransactionLoading,
        transactionError,
        refreshTransactions,
        addTransaction,
        deleteTransaction,
        updateTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);

  if (!context) {
    throw new Error(
      "useTransactions harus digunakan di dalam TransactionProvider."
    );
  }

  return context;
}
