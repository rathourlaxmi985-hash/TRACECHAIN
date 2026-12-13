import mongoose from 'mongoose';

let dbConnectionInfo = {
  connected: false,
  mode: 'disconnected',
  host: null,
  dbName: 'tracechain',
};

export function getDbConnectionInfo() {
  return {
    ...dbConnectionInfo,
    readyState: mongoose.connection.readyState,
  };
}

const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined. Check backend/.env.');
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'tracechain',
      serverSelectionTimeoutMS: 2500,
    });
    dbConnectionInfo = {
      connected: true,
      mode: 'external-mongodb',
      host: conn.connection.host,
      dbName: conn.connection.name,
    };
    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    const allowFallback =
      process.env.NODE_ENV !== 'production' &&
      process.env.MONGO_FALLBACK_MEMORY === 'true' &&
      !uriOverride;

    if (!allowFallback) {
      console.error(`MongoDB Connection Error: ${error.message}`);
      throw error;
    }

    console.warn(
      `External MongoDB unavailable (${error.message}). Starting local MongoMemoryServer engine for development...`
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create({
      instance: { dbName: 'tracechain' },
    });
    const memoryUri = mongod.getUri();
    const conn = await mongoose.connect(memoryUri, { dbName: 'tracechain' });

    dbConnectionInfo = {
      connected: true,
      mode: 'mongodb-memory-server',
      host: conn.connection.host,
      dbName: conn.connection.name,
    };
    console.log(`MongoMemoryServer Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  }
};

export default connectDB;
