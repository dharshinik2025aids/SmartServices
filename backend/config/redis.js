const { createClient } = require('redis');

let client;
async function connectRedis() {
  if (!process.env.REDIS_URL) return null;
  try {
    client = createClient({ url: process.env.REDIS_URL });
    client.on('error', (err) => console.warn('Redis error:', err.message));
    await client.connect();
    console.log('Redis connected');
    return client;
  } catch (err) {
    console.warn('Redis unavailable; continuing without cache:', err.message);
    client = null;
    return null;
  }
}
function getRedis() { return client && client.isReady ? client : null; }
module.exports = { connectRedis, getRedis };
