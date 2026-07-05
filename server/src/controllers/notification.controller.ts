import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthenticatedRequest } from '../middleware/auth';
import { jobEvents } from '../services/queue';
import db from '../services/db';
import { Notification } from '../types';
import { BadRequestError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

export const getNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new BadRequestError('User context not loaded.');
    }
    const notifs = db.findNotificationsByUserId(req.user.id);
    res.json(notifs);
  } catch (err) {
    next(err);
  }
};

export const markRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const success = db.markNotificationAsRead(id);
    if (!success) {
      throw new NotFoundError('Notification not found.');
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Server-Sent Events stream for live notification dispatching
export const streamNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new BadRequestError('User context not loaded.');
    }

    const userId = req.user.id;

    // Headers required for Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    // Send initial handshake message
    res.write(`data: ${JSON.stringify({ type: 'handshake', status: 'connected' })}\n\n`);

    // Keep connection alive with periodic heartbeats
    const heartbeat = setInterval(() => {
      res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
    }, 15000);

    // Dynamic listener for completed jobs
    const onJobCompleted = (gen: any) => {
      if (gen.userId === userId) {
        const notif: Notification = {
          id: `ntf_${crypto.randomUUID()}`,
          userId,
          title: 'Generation Completed',
          message: `Your AI Generation for product [${gen.productId || 'Fashion item'}] has completed successfully.`,
          isRead: false,
          createdAt: new Date().toISOString()
        };
        
        db.insertNotification(notif);
        res.write(`data: ${JSON.stringify({ type: 'notification', data: notif })}\n\n`);
      }
    };

    const onJobFailed = (err: any) => {
      // Stream error notifications if relevant
      const notif: Notification = {
        id: `ntf_${crypto.randomUUID()}`,
        userId,
        title: 'Generation Failed',
        message: `An error occurred during AI rendering execution.`,
        isRead: false,
        createdAt: new Date().toISOString()
      };
      
      db.insertNotification(notif);
      res.write(`data: ${JSON.stringify({ type: 'notification', data: notif })}\n\n`);
    };

    // Listen to queue events
    jobEvents.on('completed:*', onJobCompleted); // Wildcard or map manually on job events
    // For local EventEmitter, we hook completion events
    const completionListener = (gen: any) => {
      if (gen.userId === userId) {
        res.write(`data: ${JSON.stringify({ type: 'generation_success', generation: gen })}\n\n`);
      }
    };
    
    const failureListener = (jobId: string) => {
      res.write(`data: ${JSON.stringify({ type: 'generation_failure', jobId })}\n\n`);
    };

    // Register active listeners
    jobEvents.on('completed_sse', completionListener); // Queue calls this specifically
    
    req.on('close', () => {
      clearInterval(heartbeat);
      // Remove listeners to avoid memory leaks
      jobEvents.off('completed_sse', completionListener);
      logger.info(`SSE: Closed notification stream channel for user: ${userId}`);
    });

  } catch (err) {
    next(err);
  }
};
