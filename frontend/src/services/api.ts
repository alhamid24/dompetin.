
const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

if (!API_URL) {
  throw new Error(
    "EXPO_PUBLIC_API_URL belum dikonfigurasi. Periksa file .env"
  );
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  token?: string;
  body?: unknown;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { method = "GET", token, body } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Periksa koneksi jaringan dan backend."
    );
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiError(
        response.status,
        `Permintaan gagal dengan status ${response.status}.`
      );
    }

    throw new Error("Server mengirim respons yang tidak valid.");
  }

if (!response.ok) {
  let message = `Permintaan gagal dengan status ${response.status}.`;

  if (
    typeof result === "object" &&
    result !== null &&
    "message" in result &&
    typeof result.message === "string"
  ) {
    message = result.message;
  }

  throw new ApiError(response.status, message);
}

  return result as T;
}
