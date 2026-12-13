
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

import { pool } from "../config/database";

import type {
  RegisterInput,
  LoginInput,
  AuthUser,
  AuthResponse,
} from "../types/auth.types";

// JENIS ERROR AUTENTIKASI
export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "EMAIL_EXISTS"
  | "INVALID_CREDENTIALS";

export class AuthServiceError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message: string
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

// VALIDASI JWT SECRET
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET harus tersedia dan minimal 32 byte."
    );
  }

  return secret;
}

const JWT_SECRET = getJwtSecret();

const JWT_EXPIRES_IN: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

// PEMERIKSAAN UNIQUE INDEX EMAIL
function isDuplicateEmailError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const databaseError = error as {
    code?: unknown;
    constraint?: unknown;
  };

  return (
    databaseError.code === "23505" &&
    databaseError.constraint === "users_email_unique"
  );
}

// REGISTRASI
export async function registerUser(
  input: RegisterInput
): Promise<AuthResponse> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name || !email || !input.password) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Nama, email, dan password wajib diisi."
    );
  }

  if (input.password.length < 8) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Password minimal 8 karakter."
    );
  }

  if (Buffer.byteLength(input.password, "utf8") > 72) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Password maksimal 72 byte."
    );
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, passwordHash]
    );

    const user: AuthUser = result.rows[0];

    const token = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: JWT_EXPIRES_IN,
      }
    );

    return { user, token };
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      throw new AuthServiceError(
        "EMAIL_EXISTS",
        "Email sudah terdaftar."
      );
    }

    throw error;
  }
}

// LOGIN
export async function loginUser(
  input: LoginInput
): Promise<AuthResponse> {
  const email = input.email.trim().toLowerCase();

  if (!email || !input.password) {
    throw new AuthServiceError(
      "VALIDATION_ERROR",
      "Email dan password wajib diisi."
    );
  }

  if (Buffer.byteLength(input.password, "utf8") > 72) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Email atau password salah."
    );
  }

  const result = await pool.query(
    `SELECT id, name, email, password_hash
     FROM users
     WHERE LOWER(email) = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Email atau password salah."
    );
  }

  const databaseUser = result.rows[0];

  const passwordMatch = await bcrypt.compare(
    input.password,
    databaseUser.password_hash
  );

  if (!passwordMatch) {
    throw new AuthServiceError(
      "INVALID_CREDENTIALS",
      "Email atau password salah."
    );
  }

  const user: AuthUser = {
    id: databaseUser.id,
    name: databaseUser.name,
    email: databaseUser.email,
  };

  const token = jwt.sign(
    { id: user.id },
    JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: JWT_EXPIRES_IN,
    }
  );

  return { user, token };
}

// MENGAMBIL DATA USER BERDASARKAN TOKEN
export async function getAuthenticatedUser(
  userId: string
): Promise<AuthUser | null> {
  const result = await pool.query(
    `SELECT id, name, email
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as AuthUser;
}
