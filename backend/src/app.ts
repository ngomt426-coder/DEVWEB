import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import apiRoutes from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripla';

// Middlewares
app.use(cors({
  origin: '*', // For development accessibility
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Default error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Database connection & Server start
const startServer = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB.');
  } catch (error: any) {
    console.warn('\n⚠️  MongoDB connection failed! Please make sure MongoDB is running.');
    console.warn(`Error details: ${error.message}`);
    console.warn('The API server will start anyway, but operations requiring DB read/write will fail.\n');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Tripla Backend API running on: http://localhost:${PORT}`);
  });
};

startServer();
