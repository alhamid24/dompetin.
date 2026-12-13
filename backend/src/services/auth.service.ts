
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

import { pool } from "../config/database";
import {
  RegisterInput,
  LoginInput,
  AuthUser,
  AuthResponse,
} from "../types/auth.types";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET belum dikonfigurasi di .env");
  }

  return secret;
}

const JWT_SECRET: string = getJwtSecret();

const JWT_EXPIRES_IN: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

// REGISTRASI
export async function registerUser(
  input: RegisterInput
): Promise<AuthResponse> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name || !email || !input.password) {
    throw new Error("Nama, email, dan password wajib diisi");
  }

  if (input.password.length < 8) {
    throw new Error("Password minimal 8 karakter");
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE LOWER(email) = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email sudah terdaftar");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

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
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { user, token };
}

// LOGIN
export async function loginUser(
  input: LoginInput
): Promise<AuthResponse> {
  const email = input.email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT id, name, email, password_hash
     FROM users
     WHERE LOWER(email) = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error("Email atau password salah");
  }

  const databaseUser = result.rows[0];

  const passwordMatch = await bcrypt.compare(
    input.password,
    databaseUser.password_hash
  );

  if (!passwordMatch) {
    throw new Error("Email atau password salah");
  }

  const user: AuthUser = {
    id: databaseUser.id,
    name: databaseUser.name,
    email: databaseUser.email,
  };

  const token = jwt.sign(
    { id: user.id },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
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
