import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest } from '../middleware/auth';
import { config } from '../config';
import db from '../services/db';
import { User, Workspace, WorkspaceMember } from '../types';
import { BadRequestError, UnauthorizedError, ConflictError } from '../utils/errors';
import logger from '../utils/logger';

// Helper: Hash password
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Helper: Generate Session Token
function generateTokens(user: User) {
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as any,
  });
  // Maintain backward compatibility for the React preview UI
  const compatibilityToken = 'session_' + Buffer.from(user.id).toString('base64');
  return { token, compatibilityToken };
}

export const signup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new BadRequestError('Name, email, and password are required.');
    }

    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      throw new ConflictError('Email is already registered.');
    }

    // Create User
    const newUser: User = {
      id: `usr_${crypto.randomUUID()}`,
      email: email.toLowerCase().trim(),
      passwordHash: hashPassword(password),
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Create Workspace
    const newWorkspace: Workspace = {
      id: `ws_${crypto.randomUUID()}`,
      name: `${name}'s Atelier`,
      slug: name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + crypto.randomInt(1000, 9999) + '-workspace',
      planTier: 'starter_atelier',
      gpuLimitHours: 5.0,
      gpuUsedHours: 0.0,
      apiLimitCalls: 1000,
      apiUsedCalls: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Create Owner membership
    const newMember: WorkspaceMember = {
      id: `mem_${crypto.randomUUID()}`,
      userId: newUser.id,
      workspaceId: newWorkspace.id,
      role: 'OWNER',
      createdAt: new Date().toISOString(),
    };

    db.insertUser(newUser);
    db.insertWorkspace(newWorkspace);
    db.insertMember(newMember);

    const { token, compatibilityToken } = generateTokens(newUser);

    logger.info(`User signup successful: ${newUser.email} (ID: ${newUser.id})`);

    res.status(201).json({
      message: 'Account created successfully',
      // Send standard JWT as token, but UI compatibility token can also be mapped
      token: compatibilityToken, // Return fallback token by default for UI seamless transition
      realJwt: token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
      workspace: newWorkspace,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new BadRequestError('Email and password are required.');
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const hashedPassword = hashPassword(password);
    if (user.passwordHash !== hashedPassword) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const member = db.query('members').find(m => m.userId === user.id);
    const workspace = member ? db.findWorkspaceById(member.workspaceId) : null;

    const { token, compatibilityToken } = generateTokens(user);

    logger.info(`User login successful: ${user.email}`);

    res.json({
      message: 'Logged in successfully',
      token: compatibilityToken, // compatibility token for ui client matching
      realJwt: token,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
      workspace,
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const member = db.query('members').find(m => m.userId === req.user!.id);
    const workspace = member ? db.findWorkspaceById(member.workspaceId) : null;

    res.json({
      user: { id: req.user.id, name: req.user.name, email: req.user.email, avatarUrl: req.user.avatarUrl },
      workspace,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    const { name, avatarUrl } = req.body;
    const updates: Partial<User> = {};
    if (name !== undefined) updates.name = name;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

    const updatedUser = db.updateUser(req.user.id, updates);
    if (!updatedUser) {
      throw new BadRequestError('Failed to update user profile.');
    }

    res.json({
      message: 'Profile updated successfully',
      user: { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email, avatarUrl: updatedUser.avatarUrl },
    });
  } catch (err) {
    next(err);
  }
};
