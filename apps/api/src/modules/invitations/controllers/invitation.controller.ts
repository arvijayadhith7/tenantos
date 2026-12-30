import type { Request, Response, NextFunction } from 'express';

import {
  createInvitation,
  acceptInvitation,
  getTenantInvitations,
  getInvitationById,
  revokeInvitation,
} from '../services/invitation.service.js';

import type {
  CreateInvitationInput,
  AcceptInvitationInput,
  InvitationListQueryInput,
} from '../validators/invitation.validator.js';

import { AppError } from '../../../utils/errors/app-error.js';

const getRequestContext = (req: Request) => {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  if (!req.tenantContext) {
    throw new AppError('Tenant context is required.', 400);
  }

  return {
    userId: req.user.userId,
    tenantId: req.tenantContext.tenantId,
  };
};

// Create invitation.
export const createInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const { email } = req.validatedData as CreateInvitationInput;

    const invitation = await createInvitation({
      userId,
      tenantId,
      email,
    });

    res.status(201).json({
      success: true,
      message: 'Invitation sent successfully.',
      data: invitation,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Accept invitation.
export const acceptInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401);
    }

    const { token } = req.validatedData as AcceptInvitationInput;

    const result = await acceptInvitation({
      userId: req.user.userId,
      token,
    });

    res.status(200).json({
      success: true,
      message: 'Invitation accepted successfully.',
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Get tenant invitations.
export const getTenantInvitationsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);

    const query = req.validatedData as InvitationListQueryInput;

    const result = await getTenantInvitations({
      userId,
      tenantId,
      query,
    });

    res.status(200).json({
      success: true,
      message: 'Invitations fetched successfully.',
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Get invitation by ID.
export const getInvitationByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const invitationId = req.params.invitationId;

    if (typeof invitationId !== 'string') {
      throw new AppError('Invalid invitation ID.', 400);
    }

    const invitation = await getInvitationById({
      userId,
      tenantId,
      invitationId,
    });

    res.status(200).json({
      success: true,
      message: 'Invitation fetched successfully.',
      data: invitation,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Revoke invitation.
export const revokeInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const invitationId = req.params.invitationId;

    if (typeof invitationId !== 'string') {
      throw new AppError('Invalid invitation ID.', 400);
    }

    const invitation = await revokeInvitation({
      userId,
      tenantId,
      invitationId,
    });

    res.status(200).json({
      success: true,
      message: 'Invitation revoked successfully.',
      data: invitation,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
