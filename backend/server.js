const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment configuration
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Express configuration & Middleware
app.use(cors({
  origin: '*', // Allows broad connection for evaluation (or can be narrowed to React client port)
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Base diagnostics endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'PropSpace Backend API is running successfully!',
    timestamp: new Date()
  });
});

// Register API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/properties', require('./routes/propertyRoutes'));

// 404 Route handler for unregistered routes
app.use('*', (req, res, next) => {
  res.status(404).json({ message: `API Endpoint ${req.originalUrl} not found` });
});

// Centralized error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`PropSpace Server is running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
});
