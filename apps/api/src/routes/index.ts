import { Router, type Router as ExpressRouter } from 'express';

import authRoutes from '../modules/auth/routes/auth.routes.js';
import tenantRoutes from '../modules/tenants/routes/tenant.routes.js';
import projectRoutes from '../modules/projects/routes/project.routes.js';

const router: ExpressRouter = Router();

router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);
router.use('/projects', projectRoutes);

export default router;
