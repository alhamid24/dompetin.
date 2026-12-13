
import { Router } from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/auth.controller";

import { authenticateToken } from "../middleware/auth.middleware";

import {
  loginLimiter,
  registerLimiter,
} from "../middleware/rate-limit.middleware";

const router = Router();

// Registrasi dengan rate limiting
router.post("/register", registerLimiter, register);

// Login dengan rate limiting
router.post("/login", loginLimiter, login);

// Validasi sesi pengguna
router.get("/me", authenticateToken, getMe);

export default router;
