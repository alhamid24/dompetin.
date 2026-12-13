
import { apiRequest } from "./api";
import { getAuthToken } from "./auth.service";
import type { Transaction } from "../types/transaction";

type BackendTransaction = {
  id: string;
  user_id: string;
  type: "income" | "expense";
  amount: string | number;
  category: string;
  payment_method: string;
  note: string | null;
  transaction_date: string;
  created_at?: string;
  updated_at?: string;
};

interface ApiTransactionListResponse {
  success: boolean;
  message: string;
  data: BackendTransaction[];
}

interface ApiTransactionResponse {
  success: boolean;
  message: string;
  data: BackendTransaction;
}

interface ApiDeleteResponse {
  success: boolean;
  message: string;
}

function mapTransaction(
  transaction: BackendTransaction
): Transaction {
  return {
    id: transaction.id,
    type: transaction.type,
    amount: Number(transaction.amount),
    category: transaction.category,
    payment: transaction.payment_method,
    note: transaction.note ?? "",
    date: String(transaction.transaction_date).slice(0, 10),
  };
}

async function getToken(): Promise<string> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
  }

  return token;
}

// MENGAMBIL SEMUA TRANSAKSI
export async function fetchTransactions(): Promise<Transaction[]> {
  const token = await getToken();

  const result = await apiRequest<ApiTransactionListResponse>(
    "/api/transactions",
    {
      method: "GET",
      token,
    }
  );

  return result.data.map(mapTransaction);
}

// MENAMBAHKAN TRANSAKSI
export async function createTransaction(
  transaction: Transaction
): Promise<Transaction> {
  const token = await getToken();

  const result = await apiRequest<ApiTransactionResponse>(
    "/api/transactions",
    {
      method: "POST",
      token,
      body: {
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        payment_method: transaction.payment,
        note: transaction.note || null,
        transaction_date: transaction.date,
      },
    }
  );

  return mapTransaction(result.data);
}

// MEMPERBARUI TRANSAKSI
export async function editTransaction(
  transaction: Transaction
): Promise<Transaction> {
  const token = await getToken();

  const result = await apiRequest<ApiTransactionResponse>(
    `/api/transactions/${encodeURIComponent(transaction.id)}`,
    {
      method: "PUT",
      token,
      body: {
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        payment_method: transaction.payment,
        note: transaction.note || null,
        transaction_date: transaction.date,
      },
    }
  );

  return mapTransaction(result.data);
}

// MENGHAPUS TRANSAKSI
export async function removeTransaction(
  id: string
): Promise<void> {
  const token = await getToken();

  await apiRequest<ApiDeleteResponse>(
    `/api/transactions/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      token,
    }
  );
}
