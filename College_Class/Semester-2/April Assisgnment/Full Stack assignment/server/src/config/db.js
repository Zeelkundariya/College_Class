const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ Registry Hub Connectivity: SECURED at ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Security Hub Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
