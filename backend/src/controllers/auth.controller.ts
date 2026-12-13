
import { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  getAuthenticatedUser,
} from "../services/auth.service";

// REGISTRASI
export async function register(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;

    const result = await registerUser({
      name,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil!",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan.";

    if (message.includes("Email sudah terdaftar")) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    if (
      message.includes("wajib diisi") ||
      message.includes("minimal")
    ) {
      return res.status(400).json({
        success: false,
        message,
      });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

// LOGIN
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    const result = await loginUser({
      email,
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Login berhasil!",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan.";

    if (message === "Email atau password salah") {
      return res.status(401).json({
        success: false,
        message,
      });
    }

    if (message.includes("wajib diisi")) {
      return res.status(400).json({
        success: false,
        message,
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

// VALIDASI SESI
export async function getMe(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Autentikasi diperlukan.",
      });
    }

    const user = await getAuthenticatedUser(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Sesi tidak valid. Silakan login kembali.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Sesi valid.",
      data: {
        user,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}