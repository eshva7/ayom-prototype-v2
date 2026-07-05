import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import db from '../services/db';
import { config } from '../config';
import { BadRequestError, NotFoundError } from '../utils/errors';
import logger from '../utils/logger';

export const createCheckoutSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace ID context is missing.');
    }

    const { priceId } = req.body;
    if (!priceId) {
      throw new BadRequestError('Price ID is required.');
    }

    const stripeKey = config.stripe.secretKey;
    if (stripeKey) {
      // Real Stripe Checkout Session Creation
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(stripeKey, { apiVersion: '2025-02-11' as any });

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: `${req.headers.origin || 'http://localhost:3000'}/studio?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin || 'http://localhost:3000'}/pricing`,
        metadata: { workspaceId: req.workspaceId }
      });

      res.json({ url: session.url });
    } else {
      // Mock Sandbox upgrade fallback
      logger.info(`Stripe: API key absent. Simulating plan checkout for workspace: ${req.workspaceId}`);
      
      // Update plan directly in mock database
      const planTier = priceId.includes('enterprise') ? 'enterprise_couture' : 'professional_studio';
      const gpuLimitHours = planTier === 'enterprise_couture' ? 100000 : 100;
      const apiLimitCalls = planTier === 'enterprise_couture' ? 10000000 : 100000;

      db.updateWorkspace(req.workspaceId, {
        planTier,
        gpuLimitHours,
        apiLimitCalls,
        gpuUsedHours: 0.0, // reset on upgrade simulation
        apiUsedCalls: 0
      });

      // Redirect immediately to studio page
      res.json({ url: `/studio?checkout=success&tier=${planTier}` });
    }
  } catch (err) {
    next(err);
  }
};

export const createPortalSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context is missing.');
    }

    const stripeKey = config.stripe.secretKey;
    const workspace = db.findWorkspaceById(req.workspaceId);
    if (!workspace) {
      throw new NotFoundError('Workspace not found.');
    }

    if (stripeKey && workspace.stripeCustomerId) {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(stripeKey, { apiVersion: '2025-02-11' as any });

      const portalSession = await stripe.billingPortal.sessions.create({
        customer: workspace.stripeCustomerId,
        return_url: `${req.headers.origin || 'http://localhost:3000'}/studio`
      });

      res.json({ url: portalSession.url });
    } else {
      // Sandbox fallback redirect
      res.json({ url: `/studio?portal=mock` });
    }
  } catch (err) {
    next(err);
  }
};

export const handleStripeWebhook = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const stripeKey = config.stripe.secretKey;
  if (!stripeKey) {
    res.status(200).json({ received: true, msg: 'Webhook fallback: Stripe integration not enabled.' });
    return;
  }

  try {
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(stripeKey, { apiVersion: '2025-02-11' as any });
    
    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        (req as any).rawBody || JSON.stringify(req.body),
        sig,
        config.stripe.webhookSecret
      );
    } catch (err: any) {
      res.status(400).send(`Webhook Signature verification failed: ${err.message}`);
      return;
    }

    // Process webhook events
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const workspaceId = session.metadata?.workspaceId;
      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;

      if (workspaceId) {
        db.updateWorkspace(workspaceId, {
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
          planTier: 'professional_studio', // default stripe plan mapping
          gpuLimitHours: 100.0,
          apiLimitCalls: 100000,
        });
        logger.info(`Webhook: Upgraded workspace [${workspaceId}] to Professional Tier.`);
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
};
