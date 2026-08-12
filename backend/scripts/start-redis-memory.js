/**
 * Starts an in-memory Redis server for local development.
 * This is a fallback when Redis is not installed locally.
 * 
 * Usage: node scripts/start-redis-memory.js
 * 
 * The server runs until the process is killed.
 */
import { RedisMemoryServer } from 'redis-memory-server';

const redisServer = new RedisMemoryServer({
  instance: {
    port: 6379,
    ip: '127.0.0.1',
  },
});

const host = await redisServer.getHost();
const port = await redisServer.getPort();
console.log('✅ Redis Memory Server started');
console.log(`📦 URI: redis://${host}:${port}`);
console.log('Press Ctrl+C to stop');

// Keep the process alive
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping Redis Memory Server...');
  await redisServer.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Stopping Redis Memory Server...');
  await redisServer.stop();
  process.exit(0);
});