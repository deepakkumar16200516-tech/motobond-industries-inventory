require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const connectDB = require('./db');
const apiRoutes = require('./routes/api');

const app = express();

app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*',
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.use((req, res, next) => {
  connectDB().then(() => next()).catch(next);
});

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.name === 'ValidationError' ? 400 : 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
