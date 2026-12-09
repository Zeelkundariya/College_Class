const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/user.routes');
const apiRoutes = require('./routes/pincode.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'PinPoint Pro: National Registry API Operational' });
});

module.exports = app;
