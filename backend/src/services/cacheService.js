const { cache } = require('../config/redis');
const logger = require('../utils/logger');

const cacheService = {
  async getOrSet(key, fetchFn, expirationInSeconds = 3600) {
    try {
      const cached = await cache.get(key);
      if (cached !== null) {
        logger.debug(`Cache hit: ${key}`);
        return cached;
      }

      logger.debug(`Cache miss: ${key}`);
      const data = await fetchFn();
      await cache.set(key, data, expirationInSeconds);
      return data;
    } catch (error) {
      logger.error(`Cache error for key ${key}:`, error);
      return fetchFn();
    }
  },

  async invalidate(pattern) {
    await cache.delPattern(pattern);
  },

  async clearAll() {
    await cache.flush();
  }
};

module.exports = cacheService;
