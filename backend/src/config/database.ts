
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL belum dikonfigurasi di file .env");
}

export const pool = new Pool({
  connectionString,

  ssl: {
    rejectUnauthorized: false,
  },

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Menangani error pada koneksi yang sedang idle.
pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export async function testDatabaseConnection(): Promise<boolean> {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    console.log("PostgreSQL berhasil terhubung!");
    console.log("Waktu database:", result.rows[0].current_time);

    return true;
  } catch (error) {
    console.error("Koneksi PostgreSQL gagal:", error);
    return false;
  }
}
