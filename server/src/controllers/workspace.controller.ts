import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthenticatedRequest } from '../middleware/auth';
import db from '../services/db';
import { WorkspaceMember } from '../types';
import { BadRequestError, NotFoundError, ConflictError } from '../utils/errors';
import logger from '../utils/logger';

export const getWorkspaceStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context not active.');
    }

    const workspace = db.findWorkspaceById(req.workspaceId);
    if (!workspace) {
      throw new NotFoundError('Workspace not found.');
    }

    res.json(workspace);
  } catch (err) {
    next(err);
  }
};

export const getMembers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context not active.');
    }

    const members = db.findMembersByWorkspaceId(req.workspaceId);
    // Hydrate users names/emails
    const hydratedMembers = members.map(m => {
      const user = db.findUserById(m.userId);
      return {
        id: m.id,
        role: m.role,
        userId: m.userId,
        userName: user?.name || 'Unknown User',
        userEmail: user?.email || '',
        createdAt: m.createdAt,
      };
    });

    res.json(hydratedMembers);
  } catch (err) {
    next(err);
  }
};

export const inviteMember = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.workspaceId) {
      throw new BadRequestError('Workspace context not active.');
    }

    const { email, role } = req.body;
    if (!email || !role) {
      throw new BadRequestError('Invite email and role are required.');
    }

    const targetUser = db.findUserByEmail(email);
    if (!targetUser) {
      throw new NotFoundError('No user found registered with this email.');
    }

    const existingMember = db.findMemberByWorkspaceAndUser(req.workspaceId, targetUser.id);
    if (existingMember) {
      throw new ConflictError('User is already a member of this workspace.');
    }

    const newMember: WorkspaceMember = {
      id: `mem_${crypto.randomUUID()}`,
      workspaceId: req.workspaceId,
      userId: targetUser.id,
      role: role.toUpperCase(),
      createdAt: new Date().toISOString(),
    };

    db.insertMember(newMember);
    logger.info(`Invited member ${email} to workspace ${req.workspaceId} as ${role}`);

    res.status(201).json({
      message: 'Workspace invitation succeeded',
      member: newMember,
    });
  } catch (err) {
    next(err);
  }
};

export const removeMember = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    // Validate membership details
    const members = db.query('members');
    const memberToRemove = members.find(m => m.id === id);
    if (!memberToRemove || memberToRemove.workspaceId !== req.workspaceId) {
      throw new NotFoundError('Member not found in this workspace.');
    }

    // Enforce that we don't delete the OWNER unless transferring ownership
    if (memberToRemove.role === 'OWNER') {
      throw new BadRequestError('Cannot remove the workspace owner.');
    }

    db.deleteMember(id);
    logger.info(`Removed member ID ${id} from workspace`);

    res.json({ success: true, message: 'Member removed from team workspace.' });
  } catch (err) {
    next(err);
  }
};
