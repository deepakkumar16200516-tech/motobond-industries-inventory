const app = require('../src/app');
const connectDB = require('../src/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return res.status(500).json({ message: 'Database connection failed' });
  }
};
