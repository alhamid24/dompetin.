
import "dotenv/config";

import app from "./app";
import { testDatabaseConnection } from "./config/database";

const parsedPort = Number(process.env.PORT || 3000);

if (
  !Number.isInteger(parsedPort) ||
  parsedPort < 1 ||
  parsedPort > 65535
) {
  throw new Error("PORT harus berupa angka antara 1 sampai 65535.");
}

const PORT = parsedPort;

async function startServer() {
  try {
    const databaseConnected = await testDatabaseConnection();

    if (!databaseConnected) {
      console.error(
        "Server tidak dijalankan karena database gagal terhubung."
      );
      process.exit(1);
    }

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Dompetin API berjalan pada port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server mengalami error:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Gagal menjalankan Dompetin API:", error);
    process.exit(1);
  }
}

startServer();
