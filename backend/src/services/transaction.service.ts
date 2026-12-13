
import { pool } from "../config/database";
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  Transaction,
} from "../types/transaction.types";

const incomeCategories = [
  "Gaji",
  "Uang Saku",
  "Bonus",
  "Lainnya",
];

const expenseCategories = [
  "Makanan",
  "Transportasi",
  "Belanja",
  "Tagihan",
  "Lainnya",
];

export class InvalidTransactionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTransactionError";
  }
}

function isCategoryValid(type: string, category: string): boolean {
  if (type === "income") {
    return incomeCategories.includes(category);
  }

  if (type === "expense") {
    return expenseCategories.includes(category);
  }

  return false;
}

// CREATE
export async function createTransaction(
  userId: string,
  input: CreateTransactionInput
): Promise<Transaction> {
  if (!isCategoryValid(input.type, input.category)) {
    throw new InvalidTransactionError(
      "Kategori tidak sesuai dengan tipe transaksi."
    );
  }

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

// READ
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

// UPDATE
export async function updateTransaction(
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput
): Promise<Transaction | null> {
  const client = await pool.connect();

  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Ambil dan kunci transaksi milik pengguna.
    const existingResult = await client.query(
      `
        SELECT type, category
        FROM transactions
        WHERE id = $1 AND user_id = $2
        FOR UPDATE
      `,
      [transactionId, userId]
    );

    if (existingResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return null;
    }

    const existing = existingResult.rows[0] as {
      type: string;
      category: string;
    };

    // Gabungkan nilai lama dengan perubahan baru.
    const finalType = input.type ?? existing.type;
    const finalCategory = input.category ?? existing.category;

    // Validasi kombinasi akhir, bukan hanya field yang dikirim.
    if (!isCategoryValid(finalType, finalCategory)) {
      throw new InvalidTransactionError(
        "Kategori tidak sesuai dengan tipe transaksi."
      );
    }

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
      await client.query("ROLLBACK");
      transactionStarted = false;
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

    const result = await client.query(query, values);

    await client.query("COMMIT");
    transactionStarted = false;

    return (result.rows[0] as Transaction) ?? null;
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}

// DELETE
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
