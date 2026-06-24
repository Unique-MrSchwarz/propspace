const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/propspace';
    console.log(`Attempting to connect to MongoDB at: ${connStr}...`);
    const conn = await mongoose.connect(connStr);
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(`
========================================================================
ERROR: Could not connect to MongoDB database!
Please check that:
1. MongoDB is installed and running locally.
2. Or you have configured a valid MONGODB_URI connection string in:
   file:///c:/Users/B-TEC/OneDrive/Desktop/PropSpace/backend/.env
========================================================================
    `);
    process.exit(1);
  }
};

module.exports = connectDB;
