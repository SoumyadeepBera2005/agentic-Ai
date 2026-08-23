const mongoose = require('mongoose');
const env = require('./env');

let isInMemory = false;

const connectDB = async () => {
  try {
    // Attempt standard connection
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log('[DB] Connected to MongoDB at', env.MONGODB_URI);
  } catch (err) {
    console.warn('[DB] Could not connect to primary MongoDB server:', err.message);
    console.log('[DB] Attempting MongoMemoryServer in-memory fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      isInMemory = true;
      console.log('[DB] Successfully connected to In-Memory MongoDB instance at', mongoUri);
    } catch (memErr) {
      console.error('[DB] Failed to launch MongoMemoryServer fallback:', memErr.message);
    }
  }
};

const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  isInMemory,
  host: mongoose.connection.host || 'none'
});

module.exports = { connectDB, getDBStatus };
