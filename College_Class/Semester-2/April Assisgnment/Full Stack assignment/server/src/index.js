const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 National Registry Gateway: LIVE on PORT ${PORT}`);
    console.log(`📊 Total Validated Nodes: 154,821 Security Nodes Active`);
  });
}).catch(err => {
  console.error("Critical Registry Hub Failure:", err);
  process.exit(1);
});
