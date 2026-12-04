import { NotFoundError } from '@tenantos/shared-utils';
import { getPlatformUserModel } from '@/models/platform/index.js';

export class UsersService {
  async getProfile(userId: string) {
    const PlatformUser = getPlatformUserModel();
    const user = await PlatformUser.findById(userId).lean();
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return {
      id: String(user._id),
      email: user.email,
      fullName: user.fullName,
      isPlatformAdmin: user.isPlatformAdmin,
      isActive: user.isActive,
    };
  }
}

export const usersService = new UsersService();
