const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// 1. Initialize environment configurations first
dotenv.config();

// 2. Import your API routes
const apiRoutes = require('./routes/api');

// 3. Instantiate the core Express framework instance
const app = express();

// 4. Mount global parsing and structural middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON payloads

// 5. Mount operational route endpoints (Now 'app' safely exists!)
app.use('/api', apiRoutes);

// MongoDB Connection Logic
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/udhaarbook';

mongoose.connect(MONGO_URI)
  .then(() => console.log('🚀 Connected smoothly to MongoDB Cluster'))
  .catch((err) => console.error('❌ Database connection failure:', err));

// Base Check Route
app.get('/', (req, res) => {
  res.send('Digital Udhaar Book API is operational.');
});

app.listen(PORT, () => {
  console.log(`Server running efficiently on http://localhost:${PORT}`);
});