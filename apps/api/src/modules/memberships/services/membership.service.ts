import { Types } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getTenantModel } from '../../../models/platform/tenant.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

interface MembershipUser {
  userId: string;
  name: string;
  email: string;
  status: string;
  emailVerified: boolean;
  avatarUrl?: string;
  lastLoginAt?: Date;
}

interface MembershipListItem {
  membershipId: string;
  user: MembershipUser | null;
  status: string;
  invitedAt?: Date;
  joinedAt?: Date;
  createdAt: Date;
}

interface MembershipPagination {
  page: number;
  limit: number;
}

const MAX_LIMIT = 100;

// Validate IDs and verify that the authenticated user is the tenant creator.
const getAuthorizedTenant = async (userId: string, tenantId: string) => {
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  if (!Types.ObjectId.isValid(tenantId)) {
    throw new AppError('Invalid tenant ID.', 400);
  }

  const platformConnection = getPlatformConnection();
  const Tenant = getTenantModel(platformConnection);

  const userObjectId = new Types.ObjectId(userId);
  const tenantObjectId = new Types.ObjectId(tenantId);

  const tenant = await Tenant.findOne({
    _id: tenantObjectId,
    status: 'active',
  })
    .select('_id createdBy')
    .lean();

  if (!tenant) {
    throw new AppError('Tenant is not active or does not exist.', 404);
  }

  if (!tenant.createdBy.equals(userObjectId)) {
    throw new AppError('Only the tenant creator can manage memberships.', 403);
  }

  return {
    platformConnection,
    tenant,
    tenantObjectId,
    Membership: getMembershipModel(platformConnection),
    User: getUserModel(platformConnection),
  };
};

// Find a membership belonging to the specified tenant.
const getTenantMembership = async (
  Membership: ReturnType<typeof getMembershipModel>,
  membershipId: string,
  tenantId: Types.ObjectId,
) => {
  if (!Types.ObjectId.isValid(membershipId)) {
    throw new AppError('Invalid membership ID.', 400);
  }

  const membership = await Membership.findOne({
    _id: new Types.ObjectId(membershipId),
    tenantId,
  }).lean();

  if (!membership) {
    throw new AppError('Membership not found.', 404);
  }

  return membership;
};

// Prevent the tenant creator from losing their own access.
const preventCreatorMembershipChange = (
  membershipUserId: Types.ObjectId,
  creatorId: Types.ObjectId,
): void => {
  if (membershipUserId.equals(creatorId)) {
    throw new AppError('The tenant creator membership cannot be modified.', 403);
  }
};

// List tenant memberships with pagination.
export const getTenantMemberships = async (
  userId: string,
  tenantId: string,
  pagination: MembershipPagination,
) => {
  const { Membership, User, tenantObjectId } = await getAuthorizedTenant(userId, tenantId);

  const page = Math.max(1, Math.floor(pagination.page));
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(pagination.limit)));

  const skip = (page - 1) * limit;

  const [memberships, total] = await Promise.all([
    Membership.find({ tenantId: tenantObjectId })
      .select('_id userId status invitedAt joinedAt createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Membership.countDocuments({ tenantId: tenantObjectId }),
  ]);

  const userIds = memberships.map((membership) => membership.userId);

  const users = await User.find({
    _id: { $in: userIds },
  })
    .select('_id name email status emailVerified avatarUrl lastLoginAt')
    .lean();

  const userMap = new Map(users.map((user) => [user._id.toString(), user]));

  const data: MembershipListItem[] = memberships.map((membership) => {
    const user = userMap.get(membership.userId.toString());

    return {
      membershipId: membership._id.toString(),
      user: user
        ? {
            userId: user._id.toString(),
            name: user.name,
            email: user.email,
            status: user.status,
            emailVerified: user.emailVerified,
            avatarUrl: user.avatarUrl,
            lastLoginAt: user.lastLoginAt,
          }
        : null,
      status: membership.status,
      invitedAt: membership.invitedAt,
      joinedAt: membership.joinedAt,
      createdAt: membership.createdAt,
    };
  });

  return {
    members: data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get one membership belonging to the specified tenant.
export const getTenantMembershipById = async (
  userId: string,
  tenantId: string,
  membershipId: string,
) => {
  const { Membership, User, tenantObjectId } = await getAuthorizedTenant(userId, tenantId);

  const membership = await getTenantMembership(Membership, membershipId, tenantObjectId);

  const user = await User.findById(membership.userId)
    .select('_id name email status emailVerified avatarUrl lastLoginAt')
    .lean();

  return {
    membershipId: membership._id.toString(),
    user: user
      ? {
          userId: user._id.toString(),
          name: user.name,
          email: user.email,
          status: user.status,
          emailVerified: user.emailVerified,
          avatarUrl: user.avatarUrl,
          lastLoginAt: user.lastLoginAt,
        }
      : null,
    status: membership.status,
    invitedAt: membership.invitedAt,
    joinedAt: membership.joinedAt,
    createdAt: membership.createdAt,
  };
};

// Suspend an active membership.
export const suspendMembership = async (userId: string, tenantId: string, membershipId: string) => {
  const { Membership, tenant, tenantObjectId } = await getAuthorizedTenant(userId, tenantId);

  const membership = await getTenantMembership(Membership, membershipId, tenantObjectId);

  preventCreatorMembershipChange(membership.userId, tenant.createdBy);

  if (membership.status !== 'active') {
    throw new AppError('Only active memberships can be suspended.', 400);
  }

  const updatedMembership = await Membership.findOneAndUpdate(
    {
      _id: membership._id,
      tenantId: tenantObjectId,
      status: 'active',
    },
    {
      $set: { status: 'suspended' },
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedMembership) {
    throw new AppError('Membership status changed. Please try again.', 409);
  }

  return {
    membershipId: updatedMembership._id.toString(),
    status: updatedMembership.status,
  };
};

// Reactivate a suspended membership.
export const reactivateMembership = async (
  userId: string,
  tenantId: string,
  membershipId: string,
) => {
  const { Membership, tenant, tenantObjectId } = await getAuthorizedTenant(userId, tenantId);

  const membership = await getTenantMembership(Membership, membershipId, tenantObjectId);

  preventCreatorMembershipChange(membership.userId, tenant.createdBy);

  if (membership.status !== 'suspended') {
    throw new AppError('Only suspended memberships can be reactivated.', 400);
  }

  const updatedMembership = await Membership.findOneAndUpdate(
    {
      _id: membership._id,
      tenantId: tenantObjectId,
      status: 'suspended',
    },
    {
      $set: { status: 'active' },
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedMembership) {
    throw new AppError('Membership status changed. Please try again.', 409);
  }

  return {
    membershipId: updatedMembership._id.toString(),
    status: updatedMembership.status,
  };
};

// Remove an active or suspended membership.
export const removeMembership = async (userId: string, tenantId: string, membershipId: string) => {
  const { Membership, tenant, tenantObjectId } = await getAuthorizedTenant(userId, tenantId);

  const membership = await getTenantMembership(Membership, membershipId, tenantObjectId);

  preventCreatorMembershipChange(membership.userId, tenant.createdBy);

  if (!['active', 'suspended'].includes(membership.status)) {
    throw new AppError('Only active or suspended memberships can be removed.', 400);
  }

  const updatedMembership = await Membership.findOneAndUpdate(
    {
      _id: membership._id,
      tenantId: tenantObjectId,
      status: { $in: ['active', 'suspended'] },
    },
    {
      $set: { status: 'removed' },
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedMembership) {
    throw new AppError('Membership status changed. Please try again.', 409);
  }

  return {
    membershipId: updatedMembership._id.toString(),
    status: updatedMembership.status,
  };
};
