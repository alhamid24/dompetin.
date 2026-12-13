
import { Router } from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/auth.controller";

import { authenticateToken } from "../middleware/auth.middleware";

const router = Router();

// Registrasi akun
router.post("/register", register);

// Login akun
router.post("/login", login);

// Validasi sesi pengguna
router.get("/me", authenticateToken, getMe);

export default router;