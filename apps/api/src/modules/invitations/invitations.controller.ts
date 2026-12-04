import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { getInvitationModel } from '@/models/platform/index.js';

export class InvitationsController {
  async listPending(req: Request, res: Response): Promise<void> {
    if (!req.tenantContext) throw new ForbiddenError('Tenant context required');
    const Invitation = getInvitationModel();
    const invitations = await Invitation.find({
      tenantId: req.tenantContext.tenantId,
      acceptedAt: { $exists: false },
    }).lean();
    res.status(200).json({ success: true, data: invitations });
  }
}

export const invitationsController = new InvitationsController();
