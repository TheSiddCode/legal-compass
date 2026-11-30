
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import paymentRoutes from './routes/payment.routes';
import authRoutes from './routes/auth.routes';
import aiRoutes from './routes/ai.routes';
import faqRoutes from './routes/faq.routes';
import lawyerRoutes from './routes/lawyer.routes';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Debug middleware to log requests
app.use((req, res, next) => {
  console.log(
    `${new Date().toISOString()} - ${req.method} ${req.url}`
  );
  next();
});

// Routes
app.use('/api/payments', paymentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/faq', faqRoutes);
app.use('/api/lawyer-profile', lawyerRoutes);

// MongoDB connection with retry logic
const connectWithRetry = async () => {
  const mongoUri =
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/legal-compass';

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.log('Retrying connection in 5 seconds...');
    setTimeout(connectWithRetry, 5000);
  }
};

connectWithRetry();

// Error handling middleware
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error('Error details:', {
      message: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    });

    res.status(500).json({
      error: 'Something went wrong!',
      message: err.message,
    });
  }
);

// Server
const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
