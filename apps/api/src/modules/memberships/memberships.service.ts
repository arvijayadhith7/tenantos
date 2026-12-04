import { getMembershipModel } from '@/models/platform/index.js';

export class MembershipsService {
  async listForUser(userId: string) {
    const Membership = getMembershipModel();
    return Membership.find({ userId, status: 'active' }).populate('tenantId').lean();
  }
}

export const membershipsService = new MembershipsService();
