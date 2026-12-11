require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');

const PORT = process.env.PORT || 5000;
async function start() {
  await connectDB();
  await connectRedis(); // Redis is optional; application continues if it is down.
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
}
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
