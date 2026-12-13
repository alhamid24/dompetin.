
export type TransactionType = "income" | "expense";

export type PaymentMethod =
  | "Tunai"
  | "Transfer Bank"
  | "E-Wallet";

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  payment_method: PaymentMethod;
  note?: string | null;
  transaction_date: string;
}

export interface UpdateTransactionInput {
  type?: TransactionType;
  amount?: number;
  category?: string;
  payment_method?: PaymentMethod;
  note?: string | null;
  transaction_date?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: string;
  category: string;
  payment_method: PaymentMethod;
  note: string | null;
  transaction_date: string;
  created_at: Date;
  updated_at: Date;
}
