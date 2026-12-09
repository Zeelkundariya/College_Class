require("dotenv").config();

const app = require("./app/app");
const connectDatabase = require("./config/database");

// ================================
// PORT
// ================================

const PORT = process.env.PORT || 5000;

// ================================
// START SERVER
// ================================

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDatabase();

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log("========================================");
      console.log("🚀 Student Mobile App Backend");
      console.log("========================================");
      console.log(`Environment : ${process.env.NODE_ENV}`);
      console.log(`Server      : http://localhost:${PORT}`);
      console.log(`Health      : http://localhost:${PORT}/api/health`);
      console.log("========================================");
    });

    // ================================
    // SERVER ERROR
    // ================================

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`❌ Port ${PORT} is already in use.`);
        process.exit(1);
      }

      console.error("❌ Server error:", error);
    });

    // ================================
    // GRACEFUL SHUTDOWN
    // ================================

    const shutdown = () => {
      console.log("\nShutting down server...");

      server.close(() => {
        console.log("✅ Server closed.");
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("❌ Failed to start server.");
    console.error(error.message);
    process.exit(1);
  }
};

startServer();