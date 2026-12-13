
import { Router } from "express";

import { authenticateToken } from "../middleware/auth.middleware";

import {
  validateCreateTransaction,
  validateUpdateTransaction,
} from "../middleware/transaction.validation";

import {
  create,
  getAll,
  update,
  remove,
} from "../controllers/transaction.controller";

import {
  transactionLimiter,
} from "../middleware/rate-limit.middleware";

const router = Router();

// Semua endpoint transaksi wajib menggunakan JWT
router.use(authenticateToken);

// Rate limiting untuk transaksi
router.use(transactionLimiter);

// CREATE
router.post("/", validateCreateTransaction, create);

// READ
router.get("/", getAll);

// UPDATE
router.put("/:id", validateUpdateTransaction, update);

// DELETE
router.delete("/:id", remove);

export default router;
