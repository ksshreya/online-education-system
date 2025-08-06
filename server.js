// server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Initialize the app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => {
        console.error('MongoDB connection error:', err.message);
        process.exit(1); // Exit process with failure
    });

// Define a simple route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Import and use our authentication routes
app.use('/api/auth', require('./routes/auth'));

// Import and use a protected route
app.use('/api/protected', require('./routes/protected'));

// Import and use our course routes
app.use('/api/courses', require('./routes/courses'));

// Import and use our lessons routes
app.use('/api/lessons', require('./routes/lessons')); 

// Define the port the server will run on
const PORT = process.env.PORT || 4600;

// Start the server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));