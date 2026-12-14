
import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../types/authenticated-request";

import {
  registerUser,
  loginUser,
  getAuthenticatedUser,
  AuthServiceError,
} from "../services/auth.service";

// MEMERIKSA FORMAT BODY REQUEST
function isValidRequestBody(
  body: unknown
): body is Record<string, unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
  );
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

// REGISTRASI
export async function register(req: Request, res: Response) {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Format permintaan tidak valid.",
      });
    }

    const { name, email, password } = req.body;

    if (
      !isString(name) ||
      !isString(email) ||
      !isString(password)
    ) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password harus berupa teks.",
      });
    }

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
    if (error instanceof AuthServiceError) {
      const statusCode =
        error.code === "EMAIL_EXISTS" ? 409 : 400;

      return res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error(
      "Register error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

// LOGIN
export async function login(req: Request, res: Response) {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Format permintaan tidak valid.",
      });
    }

    const { email, password } = req.body;

    if (!isString(email) || !isString(password)) {
      return res.status(400).json({
        success: false,
        message: "Email dan password harus berupa teks.",
      });
    }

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
    if (error instanceof AuthServiceError) {
      const statusCode =
        error.code === "INVALID_CREDENTIALS" ? 401 : 400;

      return res.status(statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error(
      "Login error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

// VALIDASI SESI
export async function getMe(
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
    console.error(
      "Get user error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}
