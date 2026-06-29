const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const errorHandler = require('./middleware/errorHandler');

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Log HTTP requests in development mode
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Welcome Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Student Management System API',
    version: '1.0.0',
    documentation: {
      endpoints: {
        getAllStudents: 'GET /api/students (supports query params: search, grade, status, page, limit)',
        getStudentById: 'GET /api/students/:id (id can be MongoDB _id or Roll Number)',
        createStudent: 'POST /api/students (requires JSON body)',
        updateStudent: 'PUT /api/students/:id (requires JSON body)',
        deleteStudent: 'DELETE /api/students/:id'
      }
    }
  });
});

// Mount Routes
app.use('/api/students', studentRoutes);

// Error Handler Middleware (must be after routes)
app.use(errorHandler);

// Define Port
const PORT = process.env.PORT || 5000;

// Start Server
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
