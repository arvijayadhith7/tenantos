import { Router } from 'express';

import authRoutes from '../modules/auth/routes/auth.routes.js';
import tenantRoutes from '../modules/tenants/routes/tenant.routes.js';
import membershipRoutes from '../modules/memberships/routes/membership.routes.js';
import invitationRoutes from '../modules/invitations/routes/invitation.routes.js';
import rbacRoutes from '../modules/rbac/routes/rbac.routes.js';
import userRoutes from '../modules/users/routes/user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);
router.use('/memberships', membershipRoutes);
router.use('/invitations', invitationRoutes);
router.use('/rbac', rbacRoutes);
router.use('/users', userRoutes);

export default router;
