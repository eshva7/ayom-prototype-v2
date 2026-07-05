import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import storageService from '../services/storage';
import { BadRequestError } from '../utils/errors';
import logger from '../utils/logger';

export const uploadImage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new BadRequestError('No file uploaded.');
    }

    logger.info(`Upload: Processing file upload request for [${req.file.originalname}]`);
    
    // Save and compress image as webp (high quality)
    const url = await storageService.saveImage(
      req.file.buffer,
      req.file.originalname,
      'webp'
    );

    logger.info(`Upload: File successfully stored at [${url}]`);

    res.status(200).json({
      message: 'File uploaded and compressed successfully',
      url
    });
  } catch (err) {
    next(err);
  }
};
