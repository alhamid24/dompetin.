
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

const router = Router();

// Semua endpoint transaksi wajib menggunakan JWT
router.use(authenticateToken);

// CREATE
router.post("/", validateCreateTransaction, create);

// READ
router.get("/", getAll);

// UPDATE
router.put("/:id", validateUpdateTransaction, update);

// DELETE
router.delete("/:id", remove);

export default router;
