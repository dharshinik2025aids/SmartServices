const { getRedis } = require('../config/redis');
const CACHE_KEY = 'services:all';
const TTL_SECONDS = 300;

async function getCachedServices() {
  const redis = getRedis();
  if (!redis) return null;
  try {
    const value = await redis.get(CACHE_KEY);
    return value ? JSON.parse(value) : null;
  } catch (_) { return null; }
}
async function cacheServices(value) {
  const redis = getRedis();
  if (!redis) return;
  try { await redis.set(CACHE_KEY, JSON.stringify(value), { EX: TTL_SECONDS }); } catch (_) {}
}
async function invalidateServicesCache() {
  const redis = getRedis();
  if (!redis) return;
  try { await redis.del(CACHE_KEY); } catch (_) {}
}
module.exports = { getCachedServices, cacheServices, invalidateServicesCache };
