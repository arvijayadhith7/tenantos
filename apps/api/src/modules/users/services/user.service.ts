import { Types, type Connection } from 'mongoose';

import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getUserModel } from '../../../models/platform/user.model.js';
import { getTenantUserProfileModel } from '../../../tenant-models/tenant-user-profile.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

interface ListTenantUsersInput {
  tenantId: string;
  page: number;
  limit: number;
  search?: string;
  tenantConnection: Connection;
}

interface GetTenantUserInput {
  tenantId: string;
  userId: string;
  tenantConnection: Connection;
}

interface UpdateTenantUserProfileInput {
  tenantId: string;
  userId: string;
  name?: string;
  avatarUrl?: string | null;
  tenantConnection: Connection;
}

const validateObjectId = (id: string, message: string): void => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(message, 400);
  }
};

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const getActiveTenantMembership = async (tenantId: string, userId: string) => {
  const connection = getPlatformConnection();
  const Membership = getMembershipModel(connection);

  const membership = await Membership.findOne({
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
    status: 'active',
  });

  if (!membership) {
    throw new AppError('User is not an active member of this tenant.', 404);
  }

  return membership;
};

// List active users belonging to the current tenant.
export const getTenantUsers = async ({
  tenantId,
  page,
  limit,
  search,
  tenantConnection,
}: ListTenantUsersInput) => {
  validateObjectId(tenantId, 'Invalid tenant ID.');

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError('Invalid page number.', 400);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError('Invalid page limit.', 400);
  }

  const platformConnection = getPlatformConnection();

  const Membership = getMembershipModel(platformConnection);
  const User = getUserModel(platformConnection);
  const TenantUserProfile = getTenantUserProfileModel(tenantConnection);

  const memberships = await Membership.find({
    tenantId: new Types.ObjectId(tenantId),
    status: 'active',
  }).select('userId joinedAt createdAt');

  const userIds = memberships.map((membership) => membership.userId);

  if (userIds.length === 0) {
    return {
      users: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  const users = await User.find({
    _id: { $in: userIds },
    status: 'active',
    emailVerified: true,
  }).select('name email status emailVerified avatarUrl lastLoginAt createdAt');

  const profiles = await TenantUserProfile.find({
    userId: { $in: users.map((user) => user._id) },
  });

  const profileMap = new Map(profiles.map((profile) => [profile.userId.toString(), profile]));

  const membershipMap = new Map(
    memberships.map((membership) => [membership.userId.toString(), membership]),
  );

  const searchRegex = search ? new RegExp(escapeRegex(search.trim()), 'i') : undefined;

  const filteredUsers = users
    .map((user) => {
      const userId = user._id.toString();
      const profile = profileMap.get(userId);
      const membership = membershipMap.get(userId);

      return {
        userId,
        name: profile?.name ?? user.name,
        email: user.email,
        avatarUrl: profile?.avatarUrl !== undefined ? profile.avatarUrl : (user.avatarUrl ?? null),
        status: user.status,
        emailVerified: user.emailVerified,
        lastLoginAt: user.lastLoginAt ?? null,
        joinedAt: membership?.joinedAt ?? null,
        createdAt: membership?.createdAt ?? null,
      };
    })
    .filter((user) => {
      if (!searchRegex) return true;

      return searchRegex.test(user.name) || searchRegex.test(user.email);
    });

  const total = filteredUsers.length;
  const skip = (page - 1) * limit;

  return {
    users: filteredUsers.slice(skip, skip + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get one active tenant member.
export const getTenantUserById = async ({
  tenantId,
  userId,
  tenantConnection,
}: GetTenantUserInput) => {
  validateObjectId(tenantId, 'Invalid tenant ID.');
  validateObjectId(userId, 'Invalid user ID.');

  await getActiveTenantMembership(tenantId, userId);

  const connection = getPlatformConnection();
  const User = getUserModel(connection);
  const TenantUserProfile = getTenantUserProfileModel(tenantConnection);

  const user = await User.findOne({
    _id: new Types.ObjectId(userId),
    status: 'active',
    emailVerified: true,
  }).select('name email status emailVerified avatarUrl lastLoginAt createdAt');

  if (!user) {
    throw new AppError('User account not found or is not active.', 404);
  }

  const profile = await TenantUserProfile.findOne({
    userId: new Types.ObjectId(userId),
  });

  return {
    userId: user._id.toString(),
    name: profile?.name ?? user.name,
    email: user.email,
    status: user.status,
    emailVerified: user.emailVerified,
    avatarUrl: profile?.avatarUrl !== undefined ? profile.avatarUrl : (user.avatarUrl ?? null),
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
  };
};

// Update profile fields only inside the current tenant database.
export const updateTenantUserProfile = async ({
  tenantId,
  userId,
  name,
  avatarUrl,
  tenantConnection,
}: UpdateTenantUserProfileInput) => {
  validateObjectId(tenantId, 'Invalid tenant ID.');
  validateObjectId(userId, 'Invalid user ID.');

  await getActiveTenantMembership(tenantId, userId);

  const connection = getPlatformConnection();
  const User = getUserModel(connection);

  const user = await User.findOne({
    _id: new Types.ObjectId(userId),
    status: 'active',
    emailVerified: true,
  }).select('_id');

  if (!user) {
    throw new AppError('User account not found or is not active.', 404);
  }

  const TenantUserProfile = getTenantUserProfileModel(tenantConnection);

  let profile = await TenantUserProfile.findOne({
    userId: new Types.ObjectId(userId),
  });

  if (!profile) {
    profile = new TenantUserProfile({
      userId: new Types.ObjectId(userId),
    });
  }

  if (name !== undefined) {
    profile.name = name;
  }

  if (avatarUrl !== undefined) {
    profile.set('avatarUrl', avatarUrl);
  }

  await profile.save();

  return {
    userId: profile.userId.toString(),
    name: profile.name ?? null,
    avatarUrl: profile.get('avatarUrl') ?? null,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
};
