import { Router } from 'express';

import authRoutes from '../modules/auth/routes/auth.routes.js';
import tenantRoutes from '../modules/tenants/routes/tenant.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);

export default router;
