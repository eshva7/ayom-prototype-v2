import dotenv from 'dotenv';
import path from 'path';

// Load .env variables
dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'vyom_super_secret_jwt_key_99f3b890',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // Storage Fallback (Use local relative disk space by default)
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local', // 'local' | 's3'
    localDir: path.resolve(process.cwd(), 'uploads'),
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      bucket: process.env.AWS_S3_BUCKET || '',
      region: process.env.AWS_REGION || 'us-east-1',
      cdnUrl: process.env.CDN_URL || '', // Optional CloudFront/Cloudflare prefix
    }
  },
  
  // Stripe Integration
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  // AI Provider Credentials
  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    replicateApiToken: process.env.REPLICATE_API_TOKEN || '',
    huggingFaceApiKey: process.env.HUGGING_FACE_API_KEY || '',
    nanoBananaApiKey: process.env.NANO_BANANA_API_KEY || '',
    activeProvider: process.env.ACTIVE_AI_PROVIDER || 'gemini', // 'gemini' | 'nanobanana' | 'replicate' | 'huggingface' | 'mock'
  }
};
