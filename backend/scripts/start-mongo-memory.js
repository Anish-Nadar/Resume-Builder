/**
 * Starts an in-memory MongoDB server for local development.
 * This is a fallback when MongoDB is not installed locally.
 * 
 * Usage: node scripts/start-mongo-memory.js
 * 
 * The server runs until the process is killed.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create({
  instance: {
    port: 27017,
    dbName: 'career-pilot',
  },
});

const uri = mongo.getUri();
console.log('✅ MongoDB Memory Server started');
console.log(`📦 URI: ${uri}`);
console.log('Press Ctrl+C to stop');

// Keep the process alive
process.on('SIGINT', async () => {
  console.log('\n🛑 Stopping MongoDB Memory Server...');
  await mongo.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Stopping MongoDB Memory Server...');
  await mongo.stop();
  process.exit(0);
});

// Signal handlers alone do not keep Node's event loop alive. Keep the local
// development database process running until it receives SIGINT or SIGTERM.
await new Promise(() => {});
