import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthenticatedRequest } from '../middleware/auth';
import db from '../services/db';
import storageService from '../services/storage';
import { Product } from '../types';
import { BadRequestError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

export const getProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace ID context missing.');
    }
    const products = db.findProductsByWorkspaceId(req.workspaceId);
    res.json(products);
  } catch (err) {
    next(err);
  }
};

export const addProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace ID context missing.');
    }

    let { name, category, flatlayUrl } = req.body;

    // Check if user uploaded a file instead of a plain URL
    if (req.file) {
      flatlayUrl = await storageService.saveImage(
        req.file.buffer,
        req.file.originalname,
        'webp'
      );
      logger.info(`Product image uploaded & compressed: ${flatlayUrl}`);
    }

    if (!name || !category) {
      throw new BadRequestError('Product name and category are required.');
    }

    if (!flatlayUrl) {
      throw new BadRequestError('Product image (flatlayUrl or file) is required.');
    }

    const newProduct: Product = {
      id: `prod_${crypto.randomUUID()}`,
      workspaceId: req.workspaceId,
      name,
      category,
      flatlayUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.insertProduct(newProduct);
    logger.info(`Product registered successfully: ${name} (ID: ${newProduct.id})`);

    res.status(201).json(newProduct);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const product = db.findProductById(id);
    
    if (!product || product.workspaceId !== req.workspaceId) {
      throw new NotFoundError('Product not found in this workspace.');
    }

    db.deleteProduct(id);
    logger.info(`Product deleted successfully: ${id}`);

    res.json({ success: true, message: 'Product removed from catalog.' });
  } catch (err) {
    next(err);
  }
};
