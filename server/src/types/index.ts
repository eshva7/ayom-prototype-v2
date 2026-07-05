export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'DESIGNER' | 'DEVELOPER';
export type GenerationType = 'B2B_CATALOG' | 'B2C_TRY_ON' | 'LOOKBOOK';
export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  planTier: 'starter_atelier' | 'professional_studio' | 'enterprise_couture';
  gpuLimitHours: number;
  gpuUsedHours: number;
  apiLimitCalls: number;
  apiUsedCalls: number;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  createdAt: string;
}

export interface Product {
  id: string;
  workspaceId: string;
  name: string;
  category: string;
  flatlayUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface Generation {
  id: string;
  workspaceId: string;
  userId: string;
  productId?: string;
  type: GenerationType;
  status: JobStatus;
  inputImageUrl: string;
  outputImageUrl?: string;
  promptUsed?: string;
  settings: {
    environment?: string;
    lighting?: string;
    pose?: string;
    bodyType?: string;
    gender?: 'male' | 'female' | 'child' | 'elderly';
    ethnicity?: string;
    customPrompt?: string;
    avatarMeasurements?: {
      height: number;
      bust: number;
      waist: number;
      hips: number;
    };
    skinTone?: string;
    hairStyle?: string;
    garmentName?: string;
    [key: string]: any;
  };
  metrics?: {
    resolution: string;
    seed: number;
    latency: string;
    fitScore?: number;
  };
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface WebhookConfig {
  id: string;
  workspaceId: string;
  url: string;
  secret: string;
  isActive: boolean;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  workspaceId: string;
  keyPrefix: string;
  keyHash: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  lastUsedAt?: string;
}

export interface DbSchema {
  users: User[];
  workspaces: Workspace[];
  members: WorkspaceMember[];
  products: Product[];
  generations: Generation[];
  notifications: Notification[];
  webhooks: WebhookConfig[];
  apiKeys: ApiKey[];
}
