import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import { config } from './config';
import apiRouter from './routes';
import { AppError } from './utils/errors';
import logger from './utils/logger';

const app = express();

// Enable cross-origin resource sharing
app.use(cors());

// Limit caps to 50MB to support base64 custom avatar selfies
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve local compressed uploaded images statically
app.use('/uploads', express.static(config.storage.localDir));

// Log incoming API requests
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.debug(`API Request: [${req.method}] ${req.originalUrl}`);
  next();
});

// Mount Central API Routes
app.use('/api/v1', apiRouter);

// Global Error Handler Middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    logger.warn(`API Warn [${err.statusCode}]: ${err.message}`);
    res.status(err.statusCode).json({
      error: err.message,
      status: err.statusCode
    });
    return;
  }

  // Handle unhandled runtime exceptions
  logger.error(`API Fatal Error: ${err.message}`, err);
  res.status(500).json({
    error: config.nodeEnv === 'production' ? 'An unexpected internal error occurred.' : err.message,
    status: 500
  });
});

export default app;
