const mongoose = require("mongoose");

const connectDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is not defined in .env");
    }

    const connection = await mongoose.connect(mongoUri);

    console.log("");
    console.log("========================================");
    console.log("🗄️ MongoDB Connected");
    console.log("========================================");
    console.log(`Host: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);
    console.log("========================================");
    console.log("");
  } catch (error) {
    console.error("");
    console.error("❌ MongoDB Connection Failed");
    console.error("----------------------------------------");
    console.error(error.message);
    console.error("----------------------------------------");
    console.error("");

    process.exit(1);
  }
};

module.exports = connectDatabase;