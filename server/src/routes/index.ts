import express from 'express';
import multer from 'multer';
import { authenticate, requireRole } from '../middleware/auth';
import * as authController from '../controllers/auth.controller';
import * as uploadController from '../controllers/upload.controller';
import * as productController from '../controllers/product.controller';
import * as workspaceController from '../controllers/workspace.controller';
import * as aiController from '../controllers/ai.controller';
import * as paymentController from '../controllers/payment.controller';
import * as notificationController from '../controllers/notification.controller';

const router = express.Router();

// Configure multer to parse multipart file uploads into memory buffers
const upload = multer({
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB limit
  }
});

// ==========================================
// 1. AUTHENTICATION & USERS
// ==========================================
router.post('/auth/signup', authController.signup);
router.post('/auth/login', authController.login);
router.get('/auth/me', authenticate, authController.getMe);
router.put('/users/profile', authenticate, authController.updateProfile);
router.post('/upload', authenticate, upload.single('file'), uploadController.uploadImage);

// ==========================================
// 2. PRODUCT CATALOG
// ==========================================
router.get('/products', authenticate, productController.getProducts);
router.post('/products', authenticate, upload.single('file'), productController.addProduct);
router.delete('/products/:id', authenticate, productController.deleteProduct);

// ==========================================
// 3. WORKSPACE & TEAM COLLABORATION
// ==========================================
router.get('/workspaces/stats', authenticate, workspaceController.getWorkspaceStats);
router.get('/workspaces/members', authenticate, workspaceController.getMembers);
router.post('/workspaces/members', authenticate, requireRole(['OWNER', 'ADMIN']), workspaceController.inviteMember);
router.delete('/workspaces/members/:id', authenticate, requireRole(['OWNER', 'ADMIN']), workspaceController.removeMember);

// ==========================================
// 4. AI GENERATION & WEBHOOKS
// ==========================================
router.post('/generations/b2b', authenticate, aiController.generateB2b);
router.post('/generations/b2c', authenticate, aiController.generateB2c);
router.get('/generations/history', authenticate, aiController.getHistory);
router.delete('/generations/:id', authenticate, aiController.deleteGeneration);
router.post('/generations/webhooks', authenticate, aiController.registerWebhook);

// ==========================================
// 5. DEVELOPER & HEALTH SANDBOX
// ==========================================
router.post('/developer/simulate', authenticate, aiController.triggerSimulate);
router.get('/health', aiController.getHealth);

// ==========================================
// 6. PAYMENTS & SUBSCRIPTIONS
// ==========================================
router.post('/payments/create-checkout-session', authenticate, paymentController.createCheckoutSession);
router.post('/payments/create-portal-session', authenticate, paymentController.createPortalSession);
router.post('/payments/webhook', express.raw({ type: 'application/json' }), paymentController.handleStripeWebhook);

// ==========================================
// 7. REAL-TIME NOTIFICATIONS
// ==========================================
router.get('/notifications', authenticate, notificationController.getNotifications);
router.put('/notifications/:id/read', authenticate, notificationController.markRead);
router.get('/notifications/stream', authenticate, notificationController.streamNotifications);

export default router;
