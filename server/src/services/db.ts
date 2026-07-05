import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DbSchema, User, Workspace, WorkspaceMember, Product, Generation, Notification, WebhookConfig, ApiKey } from '../types';
import logger from '../utils/logger';

const DB_FILE = path.resolve(process.cwd(), 'vyom-db.json');

const DEFAULT_DB: DbSchema = {
  users: [
    {
      id: 'usr-admin',
      email: 'admin@vyom.ai',
      passwordHash: crypto.createHash('sha256').update('admin123').digest('hex'),
      name: 'Valerie Arnault',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  workspaces: [
    {
      id: 'ws-default',
      name: 'Vyom Paris Atelier',
      slug: 'paris-atelier',
      planTier: 'professional_studio',
      gpuLimitHours: 10000,
      gpuUsedHours: 4812,
      apiLimitCalls: 1000000,
      apiUsedCalls: 824192,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  members: [
    {
      id: 'mem-1',
      userId: 'usr-admin',
      workspaceId: 'ws-default',
      role: 'OWNER',
      createdAt: new Date().toISOString(),
    }
  ],
  products: [
    {
      id: 'prod-1',
      workspaceId: 'ws-default',
      name: 'Silk Slip Dress',
      category: 'Dresses',
      flatlayUrl: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'prod-2',
      workspaceId: 'ws-default',
      name: 'Sample Linen Blazer',
      category: 'Jackets',
      flatlayUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  generations: [
    {
      id: 'gen-1',
      workspaceId: 'ws-default',
      userId: 'usr-admin',
      type: 'B2B_CATALOG',
      status: 'COMPLETED',
      inputImageUrl: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&q=80&w=150',
      outputImageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
      promptUsed: 'Parisian Balcony • Golden Hour • High Fashion Stride',
      settings: { environment: 'Parisian Haussmann Balcony', lighting: 'Golden Hour Warmth', pose: 'Editorial Stride' },
      metrics: { resolution: '8K UHD', seed: 48291038, latency: '1.42s' },
      createdAt: new Date(Date.now() - 600000).toISOString(),
      updatedAt: new Date(Date.now() - 600000).toISOString(),
    },
    {
      id: 'gen-2',
      workspaceId: 'ws-default',
      userId: 'usr-admin',
      type: 'B2C_TRY_ON',
      status: 'COMPLETED',
      inputImageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      outputImageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
      promptUsed: 'Silk Satin Slip Gown • Fitted Standard UK 8 • Height 178cm',
      settings: { avatarMeasurements: { height: 178, bust: 90, waist: 68, hips: 95 } },
      metrics: { resolution: '4K Render', seed: 19482094, latency: '1.87s', fitScore: 98 },
      createdAt: new Date(Date.now() - 300000).toISOString(),
      updatedAt: new Date(Date.now() - 300000).toISOString(),
    }
  ],
  notifications: [],
  webhooks: [],
  apiKeys: []
};

export class DbClient {
  private data: DbSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): DbSchema {
    if (!fs.existsSync(DB_FILE)) {
      this.saveDefault();
      return DEFAULT_DB;
    }
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      // Ensure arrays are present for newer collections
      return {
        users: parsed.users || [],
        workspaces: parsed.workspaces || [],
        members: parsed.members || [],
        products: parsed.products || [],
        generations: parsed.generations || [],
        notifications: parsed.notifications || [],
        webhooks: parsed.webhooks || [],
        apiKeys: parsed.apiKeys || []
      };
    } catch (error) {
      logger.error('Failed to parse database, returning defaults', error);
      return DEFAULT_DB;
    }
  }

  private saveDefault() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    } catch (error) {
      logger.error('Failed to write default database file', error);
    }
  }

  private persist() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      logger.error('Failed to persist database to disk', error);
    }
  }

  // Generic helper for table read access
  public query<T extends keyof DbSchema>(table: T): DbSchema[T] {
    // Reload from disk to keep hot updates in sync across parallel dev workers
    this.data = this.load();
    return this.data[table];
  }

  // Save changes to database
  public commit<T extends keyof DbSchema>(table: T, records: DbSchema[T]) {
    this.data[table] = records;
    this.persist();
  }

  // 1. User Handlers
  public findUserById(id: string): User | undefined {
    return this.query('users').find(u => u.id === id);
  }

  public findUserByEmail(email: string): User | undefined {
    return this.query('users').find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public insertUser(user: User): User {
    const users = this.query('users');
    users.push(user);
    this.commit('users', users);
    return user;
  }

  public updateUser(id: string, updates: Partial<User>): User | undefined {
    const users = this.query('users');
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return undefined;
    users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
    this.commit('users', users);
    return users[index];
  }

  // 2. Workspace Handlers
  public findWorkspaceById(id: string): Workspace | undefined {
    return this.query('workspaces').find(w => w.id === id);
  }

  public findWorkspaceBySlug(slug: string): Workspace | undefined {
    return this.query('workspaces').find(w => w.slug === slug);
  }

  public insertWorkspace(workspace: Workspace): Workspace {
    const workspaces = this.query('workspaces');
    workspaces.push(workspace);
    this.commit('workspaces', workspaces);
    return workspace;
  }

  public updateWorkspace(id: string, updates: Partial<Workspace>): Workspace | undefined {
    const workspaces = this.query('workspaces');
    const index = workspaces.findIndex(w => w.id === id);
    if (index === -1) return undefined;
    workspaces[index] = { ...workspaces[index], ...updates, updatedAt: new Date().toISOString() };
    this.commit('workspaces', workspaces);
    return workspaces[index];
  }

  // 3. Workspace Members Handlers
  public findMembersByWorkspaceId(workspaceId: string): WorkspaceMember[] {
    return this.query('members').filter(m => m.workspaceId === workspaceId);
  }

  public findMemberByWorkspaceAndUser(workspaceId: string, userId: string): WorkspaceMember | undefined {
    return this.query('members').find(m => m.workspaceId === workspaceId && m.userId === userId);
  }

  public insertMember(member: WorkspaceMember): WorkspaceMember {
    const members = this.query('members');
    members.push(member);
    this.commit('members', members);
    return member;
  }

  public deleteMember(id: string): boolean {
    const members = this.query('members');
    const initialLen = members.length;
    const filtered = members.filter(m => m.id !== id);
    this.commit('members', filtered);
    return filtered.length < initialLen;
  }

  // 4. Product Handlers
  public findProductsByWorkspaceId(workspaceId: string): Product[] {
    return this.query('products').filter(p => p.workspaceId === workspaceId);
  }

  public findProductById(id: string): Product | undefined {
    return this.query('products').find(p => p.id === id);
  }

  public insertProduct(product: Product): Product {
    const products = this.query('products');
    products.push(product);
    this.commit('products', products);
    return product;
  }

  public deleteProduct(id: string): boolean {
    const products = this.query('products');
    const initialLen = products.length;
    const filtered = products.filter(p => p.id !== id);
    this.commit('products', filtered);
    return filtered.length < initialLen;
  }

  // 5. Generation Handlers
  public findGenerationsByWorkspaceId(workspaceId: string): Generation[] {
    return this.query('generations').filter(g => g.workspaceId === workspaceId);
  }

  public findGenerationById(id: string): Generation | undefined {
    return this.query('generations').find(g => g.id === id);
  }

  public insertGeneration(gen: Generation): Generation {
    const gens = this.query('generations');
    gens.push(gen);
    this.commit('generations', gens);
    return gen;
  }

  public updateGeneration(id: string, updates: Partial<Generation>): Generation | undefined {
    const gens = this.query('generations');
    const index = gens.findIndex(g => g.id === id);
    if (index === -1) return undefined;
    gens[index] = { ...gens[index], ...updates, updatedAt: new Date().toISOString() };
    this.commit('generations', gens);
    return gens[index];
  }

  public deleteGeneration(id: string): boolean {
    const gens = this.query('generations');
    const initialLen = gens.length;
    const filtered = gens.filter(g => g.id !== id);
    this.commit('generations', filtered);
    return filtered.length < initialLen;
  }

  // 6. Notification Handlers
  public findNotificationsByUserId(userId: string): Notification[] {
    return this.query('notifications').filter(n => n.userId === userId);
  }

  public insertNotification(notif: Notification): Notification {
    const notifs = this.query('notifications');
    notifs.push(notif);
    this.commit('notifications', notifs);
    return notif;
  }

  public markNotificationAsRead(id: string): boolean {
    const notifs = this.query('notifications');
    const index = notifs.findIndex(n => n.id === id);
    if (index === -1) return false;
    notifs[index].isRead = true;
    this.commit('notifications', notifs);
    return true;
  }

  // 7. Webhook Handlers
  public findWebhooksByWorkspaceId(workspaceId: string): WebhookConfig[] {
    return this.query('webhooks').filter(w => w.workspaceId === workspaceId);
  }

  public insertWebhook(webhook: WebhookConfig): WebhookConfig {
    const webhooks = this.query('webhooks');
    webhooks.push(webhook);
    this.commit('webhooks', webhooks);
    return webhook;
  }

  // 8. ApiKey Handlers
  public findApiKeyByPrefix(prefix: string): ApiKey | undefined {
    return this.query('apiKeys').find(k => k.keyPrefix === prefix && k.isActive);
  }

  public insertApiKey(key: ApiKey): ApiKey {
    const keys = this.query('apiKeys');
    keys.push(key);
    this.commit('apiKeys', keys);
    return key;
  }
}

export const db = new DbClient();
export default db;
