require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const { initDB } = require('./config/db');
const errorHandler = require('./middlewares/error');

// Import routes
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const syllabusRoutes = require('./routes/syllabusRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Database Connection
if (process.env.NODE_ENV !== 'test') {
  initDB().catch(err => {
    console.error('Database initialization failed:', err.message);
  });
}

// Global Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false // Allow loading local uploads from frontend
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static file uploads fallback directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount versioned routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/faculty', facultyRoutes);
app.use('/api/v1/notices', noticeRoutes);
app.use('/api/v1/syllabus', syllabusRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// Root path confirmation
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CSBS Department Portal API is running.'
  });
});

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

module.exports = server;
