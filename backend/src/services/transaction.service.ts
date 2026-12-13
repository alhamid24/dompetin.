
import { pool } from "../config/database";
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  Transaction,
} from "../types/transaction.types";

// CREATE: Menambahkan transaksi
export async function createTransaction(
  userId: string,
  input: CreateTransactionInput
): Promise<Transaction> {
  const query = `
    INSERT INTO transactions (
      user_id,
      type,
      amount,
      category,
      payment_method,
      note,
      transaction_date
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `;

  const values = [
    userId,
    input.type,
    input.amount,
    input.category,
    input.payment_method,
    input.note ?? null,
    input.transaction_date,
  ];

  const result = await pool.query(query, values);

  return result.rows[0] as Transaction;
}

// READ: Mengambil semua transaksi milik pengguna
export async function getTransactions(
  userId: string
): Promise<Transaction[]> {
  const query = `
    SELECT *
    FROM transactions
    WHERE user_id = $1
    ORDER BY transaction_date DESC, created_at DESC
  `;

  const result = await pool.query(query, [userId]);

  return result.rows as Transaction[];
}

// UPDATE: Mengubah transaksi milik pengguna
export async function updateTransaction(
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput
): Promise<Transaction | null> {
  const fields = [
    "type",
    "amount",
    "category",
    "payment_method",
    "note",
    "transaction_date",
  ] as const;

  const updates: string[] = [];
  const values: unknown[] = [];

  for (const field of fields) {
    if (input[field] !== undefined) {
      values.push(input[field]);
      updates.push(`${field} = $${values.length}`);
    }
  }

  if (updates.length === 0) {
    return null;
  }

  updates.push("updated_at = NOW()");

  values.push(transactionId);
  const transactionIdPosition = values.length;

  values.push(userId);
  const userIdPosition = values.length;

  const query = `
    UPDATE transactions
    SET ${updates.join(", ")}
    WHERE id = $${transactionIdPosition}
      AND user_id = $${userIdPosition}
    RETURNING *
  `;

  const result = await pool.query(query, values);

  return (result.rows[0] as Transaction) ?? null;
}

// DELETE: Menghapus transaksi milik pengguna
export async function deleteTransaction(
  userId: string,
  transactionId: string
): Promise<boolean> {
  const query = `
    DELETE FROM transactions
    WHERE id = $1 AND user_id = $2
    RETURNING id
  `;

  const result = await pool.query(query, [
    transactionId,
    userId,
  ]);

  return result.rowCount !== null && result.rowCount > 0;
}
