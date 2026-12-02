const mongoose = require('mongoose');

const cache = global.__motobondMongoose || (global.__motobondMongoose = { promise: null });
const LOCAL_MONGODB_URI = 'mongodb://127.0.0.1:27017/motobond_inventory';

async function connectDB() {
  const uri = process.env.MONGODB_URI || LOCAL_MONGODB_URI;

  if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set in production');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (mongoose.connection.readyState === 0) {
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }

  await cache.promise;
  return mongoose;
}

module.exports = connectDB;
