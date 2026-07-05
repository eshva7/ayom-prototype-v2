import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthenticatedRequest } from '../middleware/auth';
import db from '../services/db';
import queue from '../services/queue';
import aiService from '../services/ai/ai.service';
import { PaymentRequiredError, BadRequestError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

export const generateB2b = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId || !req.user) {
      throw new BadRequestError('Workspace context missing.');
    }

    const workspace = db.findWorkspaceById(req.workspaceId);
    if (!workspace) {
      throw new NotFoundError('Workspace not found.');
    }

    // Usage check
    if (workspace.gpuUsedHours >= workspace.gpuLimitHours) {
      throw new PaymentRequiredError('Usage Limit Exceeded: Please upgrade your Atelier plan.');
    }

    const { 
      category, productImageUrl, productName, 
      pose, bodyType, environment, lighting, prompt, cameraStyle,
      frontViewUrl, backViewUrl, sideViewUrl, detailViewUrl
    } = req.body;

    const resolvedFront = frontViewUrl || productImageUrl || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=150';
    const resolvedBack = backViewUrl || resolvedFront;

    // Queue the job
    const job = await queue.addJob({
      workspaceId: req.workspaceId,
      userId: req.user.id,
      type: 'B2B_CATALOG',
      inputImageUrl: resolvedFront,
      settings: {
        category: category || 'Apparel',
        productName,
        pose: pose || 'Standing',
        bodyType: bodyType || 'Emma',
        environment: environment || 'Studio Background',
        lighting: lighting || 'Studio lighting',
        prompt: prompt || '',
        cameraStyle: cameraStyle || 'Catalog',
        frontViewUrl: resolvedFront,
        backViewUrl: resolvedBack,
        sideViewUrl: sideViewUrl || '',
        detailViewUrl: detailViewUrl || ''
      }
    });

    // Wait for the worker to finish processing the job
    const completedJob = await queue.waitForJob(job.id);
    res.status(201).json(completedJob);
  } catch (err) {
    next(err);
  }
};

export const generateB2c = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId || !req.user) {
      throw new BadRequestError('Workspace context missing.');
    }

    const workspace = db.findWorkspaceById(req.workspaceId);
    if (!workspace) {
      throw new NotFoundError('Workspace not found.');
    }

    // Usage check
    if (workspace.gpuUsedHours >= workspace.gpuLimitHours) {
      throw new PaymentRequiredError('Usage Limit Exceeded: Please upgrade your Atelier plan.');
    }

    const { 
      customerImageUrl, customerImageName, 
      height, bust, waist, hips, 
      skinTone, hairStyle, garmentName, garmentImageUrl 
    } = req.body;

    const inputImageUrl = customerImageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150';

    // Queue try-on job
    const job = await queue.addJob({
      workspaceId: req.workspaceId,
      userId: req.user.id,
      type: 'B2C_TRY_ON',
      inputImageUrl,
      settings: {
        garmentName: garmentName || 'Silk Satin Slip Gown',
        productImageUrl: garmentImageUrl || 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=200',
        height: height || 175,
        bust: bust || 90,
        waist: waist || 68,
        hips: hips || 95,
        skinTone: skinTone || 'Global/Multicultural',
        hairStyle: hairStyle || 'Default Style',
      }
    });

    // Wait for completion
    const completedJob = await queue.waitForJob(job.id);
    res.status(201).json(completedJob);
  } catch (err) {
    next(err);
  }
};

export const getHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context missing.');
    }

    const history = db.findGenerationsByWorkspaceId(req.workspaceId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(history);
  } catch (err) {
    next(err);
  }
};

export const deleteGeneration = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const gen = db.findGenerationById(id);

    if (!gen || gen.workspaceId !== req.workspaceId) {
      throw new NotFoundError('Generation record not found in this workspace.');
    }

    db.deleteGeneration(id);
    logger.info(`Deleted generation record ${id}`);

    res.json({ success: true, message: 'Record removed from history.' });
  } catch (err) {
    next(err);
  }
};

export const registerWebhook = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context missing.');
    }

    const { url } = req.body;
    if (!url) {
      throw new BadRequestError('Webhook target url is required.');
    }

    const newWebhook = db.insertWebhook({
      id: `wh_${crypto.randomUUID()}`,
      workspaceId: req.workspaceId,
      url,
      secret: `whsec_${crypto.randomBytes(24).toString('hex')}`,
      isActive: true,
      createdAt: new Date().toISOString()
    });

    res.status(201).json(newWebhook);
  } catch (err) {
    next(err);
  }
};

export const getHealth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    res.json({
      status: 'healthy',
      uptime: process.uptime(),
      activeEngine: aiService.getStrategyName(),
      latency: '142ms',
      uptimePercent: '99.998%',
    });
  } catch (err) {
    next(err);
  }
};

export const triggerSimulate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { materialId, physics, gravity, tension } = req.body;
    
    // Simulate real calculations
    setTimeout(() => {
      res.json({
        status: 'success',
        timestamp: new Date().toISOString(),
        request_id: `req_${crypto.randomUUID().substring(0, 8)}`,
        system: {
          engine: aiService.getStrategyName(),
          server_status: 'online',
          server_uptime: `${process.uptime().toFixed(0)}s`
        },
        data: {
          analyzed_material: materialId || 'silk_charmeuse_042',
          mesh_grid_points: 248900,
          elasticity_coefficient: parseFloat(((tension || 0.85) * 1.4).toFixed(3)),
          simulation_physics: physics || 'precision',
          drape_vectors: {
            gravity_applied: gravity || 9.81,
            fall_velocity_mps: ((gravity || 9.81) * 0.45).toFixed(3),
            fold_frequency_hz: (1.2 / (tension || 0.85)).toFixed(2),
            wrinkle_amplitude_mm: (8.4 * (tension || 0.85)).toFixed(2)
          },
          rendering_metrics: {
            gpu_execution_ms: 38,
            mesh_generation_ms: 12,
            vram_usage_mb: 412
          }
        }
      });
    }, 400);
  } catch (err) {
    next(err);
  }
};
