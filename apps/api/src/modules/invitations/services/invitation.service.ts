import { Types } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getTenantModel } from '../../../models/platform/tenant.model.js';
import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getInvitationModel } from '../../../models/platform/invitation.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { sendInvitationEmail } from '../../auth/services/email.service.js';
import { generateInvitationToken, hashInvitationToken } from '../utils/invitation-token.util.js';
import { AppError } from '../../../utils/errors/app-error.js';
import type { InvitationListQueryInput } from '../validators/invitation.validator.js';

interface CreateInvitationInput {
  userId: string;
  tenantId: string;
  email: string;
}

interface CreateInvitationResult {
  invitationId: string;
  email: string;
  status: 'pending';
  expiresAt: Date;
}

interface AcceptInvitationInput {
  userId: string;
  token: string;
}

interface AcceptInvitationResult {
  invitationId: string;
  tenantId: string;
  membershipId: string;
  status: 'accepted';
}

interface GetTenantInvitationsInput {
  userId: string;
  tenantId: string;
  query: InvitationListQueryInput;
}

interface GetTenantInvitationsResult {
  invitations: {
    invitationId: string;
    tenantId: string;
    email: string;
    invitedBy: string;
    status: string;
    expiresAt: Date;
    acceptedAt?: Date;
    acceptedBy?: string;
    revokedAt?: Date;
    createdAt: Date;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

interface GetInvitationByIdInput {
  userId: string;
  tenantId: string;
  invitationId: string;
}

interface GetInvitationByIdResult {
  invitationId: string;
  tenantId: string;
  email: string;
  invitedBy: string;
  status: string;
  expiresAt: Date;
  acceptedAt?: Date;
  acceptedBy?: string;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface RevokeInvitationInput {
  userId: string;
  tenantId: string;
  invitationId: string;
}

interface RevokeInvitationResult {
  invitationId: string;
  status: 'revoked';
  revokedAt: Date;
}
const INVITATION_EXPIRY_DAYS = 7;

export const createInvitation = async (
  { userId, tenantId, email }: CreateInvitationInput): Promise<CreateInvitationResult> => {
  // 1. Validate authenticated user and tenant IDs.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }
  const platformConnection = getPlatformConnection();

  const Tenant = getTenantModel(platformConnection);
  const Membership = getMembershipModel(platformConnection);
  const Invitation = getInvitationModel(platformConnection);
  const User = getUserModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);
  const normalizedEmail = email.trim().toLowerCase();

  // 2. Verify that the tenant exists and is active.
  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id name createdBy')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  // 3. Only the tenant creator can invite members for now.
  if (!tenant.createdBy.equals(userObjectId)) {
    throw new AppError('Only the tenant creator can invite members.', 403);
  }

  // 4. Find the user associated with the invitation email.
  const existingUser = await User.findOne({
    email: normalizedEmail,
  })
    .select('_id name status')
    .lean();

  // 5. Prevent invitations to unavailable accounts.
  if (
    existingUser &&
    (existingUser.status === 'suspended' || existingUser.status === 'deactivated')
  ) {
    throw new AppError('This email belongs to an unavailable account.', 409);
  }
  // 6. Prevent invitations to users who already have an active membership.
  if (existingUser) {
    const existingMembership = await Membership.exists({
      tenantId: tenantObjectId,
      userId: existingUser._id,
      status: {
        $in: ['active', 'suspended', 'invited'],
      },
    });

    if (existingMembership) {
      throw new AppError(
        'This user already has an active or restricted membership in the tenant.',
        409,
      );
    }
  }
  // 7. Prevent duplicate pending invitations.
  const now = new Date();

  const existingInvitation = await Invitation.findOne({
    tenantId: tenantObjectId,
    email: normalizedEmail,
    status: 'pending',
    expiresAt: { $gt: now },
  })
    .select('_id')
    .lean();

  if (existingInvitation) {
    throw new AppError('A pending invitation already exists for this email.', 409);
  }
  // 8. Verify the inviter account.
  const inviter = await User.findById(userObjectId).select('name').lean();

  if (!inviter) {
    throw new AppError('Inviter account not found.', 404);
  }
  // 9. Generate a secure invitation token.
  const invitationToken = generateInvitationToken();
  const tokenHash = hashInvitationToken(invitationToken);

  const expiresAt = new Date(now.getTime() + INVITATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
  // 10. Save only the hashed token in the database.
  const invitation = await Invitation.create({
    tenantId: tenantObjectId,
    email: normalizedEmail,
    invitedBy: userObjectId,
    tokenHash,
    status: 'pending',
    expiresAt,
  });
  // 11. Send the invitation email.
  try {
    await sendInvitationEmail({
      email: normalizedEmail,
      tenantName: tenant.name,
      inviterName: inviter.name,
      invitationToken,
    });
  } catch {
    // Revoke the invitation if email delivery fails.
    await Invitation.updateOne(
      {
        _id: invitation._id,
        status: 'pending',
      },
      {
        $set: {
          status: 'revoked',
          revokedAt: new Date(),
        },
      },
    );
    throw new AppError('Unable to send invitation email. Please try again.', 502);
  }
  // 12. Return safe invitation details.
  return {
    invitationId: invitation._id.toString(),
    email: invitation.email,
    status: 'pending',
    expiresAt: invitation.expiresAt,
  };
};

export const acceptInvitation = async (
  { userId, token }: AcceptInvitationInput): Promise<AcceptInvitationResult> => {
  // 1. Validate authenticated user.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }
  const platformConnection = getPlatformConnection();

  const Invitation = getInvitationModel(platformConnection);
  const Membership = getMembershipModel(platformConnection);
  const Tenant = getTenantModel(platformConnection);
  const User = getUserModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tokenHash = hashInvitationToken(token);
  // 2. Find invitation using the hashed token.
  // Include invitedBy and createdAt because membership creation needs them.
  const invitation = await Invitation.findOne({
    tokenHash,
  })
    .select('_id tenantId email invitedBy status expiresAt createdAt')
    .lean();

  if (!invitation) {
    throw new AppError('Invalid invitation token.', 400);
  }
  // 3. Check invitation status.
  if (invitation.status !== 'pending') {
    throw new AppError('This invitation is no longer available.', 409);
  }
  // 4. Handle expired invitations.
  const now = new Date();

  if (invitation.expiresAt <= now) {
    await Invitation.updateOne(
      {
        _id: invitation._id,
        status: 'pending',
        expiresAt: { $lte: now },
      },
      {
        $set: { status: 'expired' },
      },
    );
    throw new AppError('This invitation has expired.', 410);
  }
  // 5. Start MongoDB transaction.
  const session = await platformConnection.startSession();

  try {
    let result: AcceptInvitationResult | null = null;

    await session.withTransaction(async () => {
      // 6. Verify the authenticated user.
      const user = await User.findOne({
        _id: userObjectId,
        status: 'active',
        emailVerified: true,
      })
        .select('_id email status emailVerified')
        .session(session)
        .lean();

      if (!user) {
        throw new AppError(
          'An active, verified account is required to accept this invitation.',
          403,
        );
      }
      // 7. Verify that the invitation belongs to this user's email.
      if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
        throw new AppError('Your account email does not match the invitation email.', 403);
      }
      // 8. Verify that the tenant is still active.
      const tenant = await Tenant.findOne(
        { _id: invitation.tenantId, status: 'active' }
      )
        .select('_id')
        .session(session)
        .lean();

      if (!tenant) {
        throw new AppError('The invited tenant is not active.', 404);
      }
      // 9. Atomically claim the pending invitation.
      const acceptedAt = new Date();
      const acceptedInvitation = await Invitation.findOneAndUpdate(
        {
          _id: invitation._id,
          status: 'pending',
          expiresAt: { $gt: acceptedAt },
        },
        {
          $set: {
            status: 'accepted',
            acceptedAt,
            acceptedBy: userObjectId,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!acceptedInvitation) {
        throw new AppError('This invitation is no longer available or has expired.', 409);
      }
      // 10. Check whether this user already has a membership record.
      const existingMembership = await Membership.findOne({
        userId: userObjectId,
        tenantId: invitation.tenantId,
      }).session(session);

      let membershipId: string;

      if (existingMembership) {
        // Active and suspended memberships cannot accept another invitation.
        if (existingMembership.status === 'active' || existingMembership.status === 'suspended') {
          throw new AppError(
            'You already have an active or suspended membership in this tenant.',
            409,
          );
        }
        // Re-activate the existing removed or invited membership.
        const reactivatedMembership = await Membership.findOneAndUpdate(
          {
            _id: existingMembership._id,
            status: existingMembership.status,
          },
          {
            $set: {
              status: 'active',
              invitedBy: invitation.invitedBy,
              invitedAt: invitation.createdAt,
              joinedAt: acceptedAt,
            },
          },
          {
            new: true,
            session,
          },
        );

        if (!reactivatedMembership) {
          throw new AppError('Membership could not be reactivated. Please try again.', 409);
        }

        membershipId = reactivatedMembership._id.toString();
      } else {
        // Create a membership only when no previous record exists.
        const [membership] = await Membership.create(
          [
            {
              userId: userObjectId,
              tenantId: invitation.tenantId,
              status: 'active',
              invitedBy: invitation.invitedBy,
              invitedAt: invitation.createdAt,
              joinedAt: acceptedAt,
            },
          ],
          { session },
        );

        if (!membership) {
          throw new AppError('Unable to create tenant membership.', 500);
        }
        membershipId = membership._id.toString();
      }

      result = {
        invitationId: invitation._id.toString(),
        tenantId: invitation.tenantId.toString(),
        membershipId,
        status: 'accepted',
      };
    });

    if (!result) {
      throw new AppError('Invitation acceptance failed.', 500);
    }
    return result;
  } finally {
    await session.endSession();
  }
};

export const getTenantInvitations = async (
  { userId, tenantId, query }: GetTenantInvitationsInput): Promise<GetTenantInvitationsResult> => {
  // 1. Validate authenticated user and tenant IDs.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Tenant = getTenantModel(platformConnection);
  const Invitation = getInvitationModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);

  const { page, limit, status } = query;

  // 2. Verify that the tenant exists and is active.
  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id createdBy')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  // 3. Only the tenant creator can view invitations for now.
  if (!tenant.createdBy.equals(userObjectId)) {
    throw new AppError('Only the tenant creator can view invitations.', 403);
  }

  // 4. Build invitation filter.
  const filter = {
    tenantId: tenantObjectId,
    ...(status ? { status } : {}),
  };

  // 5. Calculate pagination.
  const skip = (page - 1) * limit;

  // 6. Fetch invitations and total count.
  const [invitations, total] = await Promise.all([
    Invitation.find(filter)
      .select(
        '_id tenantId email invitedBy status expiresAt acceptedAt acceptedBy revokedAt createdAt',
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Invitation.countDocuments(filter),
  ]);

  // 7. Calculate total pages.
  const totalPages = Math.ceil(total / limit);

  // 8. Return safe invitation details.
  return {
    invitations: invitations.map((invitation) => ({
      invitationId: invitation._id.toString(),
      tenantId: invitation.tenantId.toString(),
      email: invitation.email,
      invitedBy: invitation.invitedBy.toString(),
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      ...(invitation.acceptedAt && {
        acceptedAt: invitation.acceptedAt,
      }),
      ...(invitation.acceptedBy && {
        acceptedBy: invitation.acceptedBy.toString(),
      }),
      ...(invitation.revokedAt && {
        revokedAt: invitation.revokedAt,
      }),
      createdAt: invitation.createdAt,
    })),

    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

export const getInvitationById = async ({
  userId,
  tenantId,
  invitationId,
}: GetInvitationByIdInput): Promise<GetInvitationByIdResult> => {
  // 1. Validate IDs.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  if (!Types.ObjectId.isValid(invitationId)) {
    throw new AppError('Invalid invitation ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Tenant = getTenantModel(platformConnection);
  const Invitation = getInvitationModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);
  const invitationObjectId = new Types.ObjectId(invitationId);

  // 2. Verify active tenant.
  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id createdBy')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  // 3. Verify creator authorization.
  if (!tenant.createdBy.equals(userObjectId)) {
    throw new AppError('Only the tenant creator can view invitations.', 403);
  }

  // 4. Find invitation within the requested tenant.
  const invitation = await Invitation.findOne({
    _id: invitationObjectId,
    tenantId: tenantObjectId,
  })
    .select(
      '_id tenantId email invitedBy status expiresAt acceptedAt acceptedBy revokedAt createdAt updatedAt',
    )
    .lean();

  if (!invitation) {
    throw new AppError('Invitation not found.', 404);
  }

  // 5. Return safe invitation details.
  return {
    invitationId: invitation._id.toString(),
    tenantId: invitation.tenantId.toString(),
    email: invitation.email,
    invitedBy: invitation.invitedBy.toString(),
    status: invitation.status,
    expiresAt: invitation.expiresAt,
    ...(invitation.acceptedAt && {
      acceptedAt: invitation.acceptedAt,
    }),
    ...(invitation.acceptedBy && {
      acceptedBy: invitation.acceptedBy.toString(),
    }),
    ...(invitation.revokedAt && {
      revokedAt: invitation.revokedAt,
    }),
    createdAt: invitation.createdAt,
    updatedAt: invitation.updatedAt,
  };
};

export const revokeInvitation = async ({
  userId,
  tenantId,
  invitationId,
}: RevokeInvitationInput): Promise<RevokeInvitationResult> => {
  // 1. Validate IDs.
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  if (!Types.ObjectId.isValid(invitationId)) {
    throw new AppError('Invalid invitation ID.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Tenant = getTenantModel(platformConnection);
  const Invitation = getInvitationModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);
  const invitationObjectId = new Types.ObjectId(invitationId);

  // 2. Verify active tenant.
  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id createdBy')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  // 3. Verify creator authorization.
  if (!tenant.createdBy.equals(userObjectId)) {
    throw new AppError('Only the tenant creator can revoke invitations.', 403);
  }

  // 4. Atomically revoke only a pending invitation.
  const revokedAt = new Date();

  const invitation = await Invitation.findOneAndUpdate(
    {
      _id: invitationObjectId,
      tenantId: tenantObjectId,
      status: 'pending',
      expiresAt: { $gt: revokedAt },
    },
    {
      $set: {
        status: 'revoked',
        revokedAt,
      },
    },
    {
      new: true,
    },
  )
    .select('_id status revokedAt')
    .lean();

  if (!invitation) {
    const existingInvitation = await Invitation.findOne({
      _id: invitationObjectId,
      tenantId: tenantObjectId,
    })
      .select('_id status expiresAt')
      .lean();

    if (!existingInvitation) {
      throw new AppError('Invitation not found.', 404);
    }

    if (existingInvitation.status === 'pending' && existingInvitation.expiresAt <= revokedAt) {
      await Invitation.updateOne(
        {
          _id: invitationObjectId,
          tenantId: tenantObjectId,
          status: 'pending',
          expiresAt: { $lte: revokedAt },
        },
        {
          $set: { status: 'expired' },
        },
      );

      throw new AppError('This invitation has expired.', 410);
    }

    throw new AppError('Only pending invitations can be revoked.', 409);
  }

  // 5. Return safe response.
  return {
    invitationId: invitation._id.toString(),
    status: 'revoked',
    revokedAt: invitation.revokedAt!,
  };
};
