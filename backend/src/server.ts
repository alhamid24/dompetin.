
import "dotenv/config";

import app from "./app";
import { testDatabaseConnection } from "./config/database";

const PORT = Number(process.env.PORT) || 3000;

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
      console.error("Server mengalami error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Gagal menjalankan Dompetin API:", error);
    process.exit(1);
  }
}

startServer();
