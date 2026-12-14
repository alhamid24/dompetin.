
import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/authenticated-request";

import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  InvalidTransactionError,
} from "../services/transaction.service";

import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from "../types/transaction.types";

// CREATE
export async function create(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Autentikasi diperlukan.",
      });
    }

    const input = req.body as CreateTransactionInput;

    const transaction = await createTransaction(userId, input);

    return res.status(201).json({
      success: true,
      message: "Transaksi berhasil ditambahkan.",
      data: transaction,
    });
  } catch (error) {
    if (error instanceof InvalidTransactionError) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(
      "Create transaction error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan transaksi.",
    });
  }
}

// READ
export async function getAll(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Autentikasi diperlukan.",
      });
    }

    const transactions = await getTransactions(userId);

    return res.status(200).json({
      success: true,
      message: "Data transaksi berhasil diambil.",
      data: transactions,
    });
  } catch (error) {
    console.error(
      "Get transactions error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data transaksi.",
    });
  }
}

// UPDATE
export async function update(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const userId = req.user?.id;

    const transactionId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Autentikasi diperlukan.",
      });
    }

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "ID transaksi tidak ditemukan.",
      });
    }

    const input = req.body as UpdateTransactionInput;

    const transaction = await updateTransaction(
      userId,
      transactionId,
      input
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan atau tidak ada perubahan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil diperbarui.",
      data: transaction,
    });
  } catch (error) {
    if (error instanceof InvalidTransactionError) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(
      "Update transaction error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui transaksi.",
    });
  }
}

// DELETE
export async function remove(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const userId = req.user?.id;

    const transactionId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Autentikasi diperlukan.",
      });
    }

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "ID transaksi tidak ditemukan.",
      });
    }

    const deleted = await deleteTransaction(
      userId,
      transactionId
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil dihapus.",
    });
  } catch (error) {
    console.error(
      "Delete transaction error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Gagal menghapus transaksi.",
    });
  }
}
