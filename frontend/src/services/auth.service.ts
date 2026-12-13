
import * as SecureStore from "expo-secure-store";
import { apiRequest } from "./api";

const TOKEN_KEY = "dompetin_auth_token";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

interface ApiAuthResponse {
  success: boolean;
  message: string;
  data: AuthResponse;
}

interface ApiMeResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

// Memeriksa format dasar JWT.
function isValidToken(token: unknown): token is string {
  return (
    typeof token === "string" &&
    token.length > 0 &&
    token.split(".").length === 3
  );
}

// REGISTRASI
export async function registerUser(
  input: RegisterInput
): Promise<AuthResponse> {
  const result = await apiRequest<ApiAuthResponse>(
    "/api/auth/register",
    {
      method: "POST",
      body: input,
    }
  );

  if (!isValidToken(result.data?.token)) {
    throw new Error("Token autentikasi dari server tidak valid.");
  }

  await SecureStore.setItemAsync(TOKEN_KEY, result.data.token);

  return result.data;
}

// LOGIN
export async function loginUser(
  input: LoginInput
): Promise<AuthResponse> {
  const result = await apiRequest<ApiAuthResponse>(
    "/api/auth/login",
    {
      method: "POST",
      body: input,
    }
  );

  if (!isValidToken(result.data?.token)) {
    throw new Error("Token autentikasi dari server tidak valid.");
  }

  await SecureStore.setItemAsync(TOKEN_KEY, result.data.token);

  return result.data;
}

// MENGAMBIL TOKEN
export async function getAuthToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

// LOGOUT
export async function logoutUser(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// MEMVALIDASI SESI LOGIN
export async function getCurrentUser(
  token: string
): Promise<AuthUser> {
  const result = await apiRequest<ApiMeResponse>(
    "/api/auth/me",
    {
      method: "GET",
      token,
    }
  );

  return result.data.user;
}
