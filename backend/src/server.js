require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const cron = require('node-cron');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const pizzaRoutes = require('./routes/pizzaRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require('./middleware/errorMiddleware');
const User = require('./models/User');
const { initSocket } = require('./services/socketService');
const { sendLowStockAlerts } = require('./services/inventoryService');

const app = express();
const server = http.createServer(app);

initSocket(server);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/pizza', pizzaRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const bootstrapAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return;

  const hash = await bcrypt.hash(password, 10);
  await User.create({
    name: 'Admin',
    email: email.toLowerCase(),
    password: hash,
    role: 'admin',
    isVerified: true
  });
  console.log('Default admin created');
};

const start = async () => {
  await connectDB();
  await bootstrapAdmin();

  cron.schedule('*/2 * * * *', async () => {
    try {
      await sendLowStockAlerts();
    } catch (error) {
      console.error('Low stock alert job failed:', error.message);
    }
  });

  const port = process.env.PORT || 5000;
  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

start();
