
import { Router, type Router as ExpressRouter } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { resolveTenantContext } from '../../../middleware/tenant-context.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  createProjectController,
  getAllProjectsController,
  getProjectByIdController,
  updateProjectController,
  deleteProjectController,
} from '../controllers/project.controller.js';

import {
  createProjectSchema,
  updateProjectSchema,
} from '../../../validators/project.validators.js';

const router: ExpressRouter = Router();

router.use(authenticate, resolveTenantContext);

router.get('/', getAllProjectsController);
router.get('/:projectId', getProjectByIdController);
router.post('/', validate(createProjectSchema), createProjectController);
router.patch('/:projectId', validate(updateProjectSchema), updateProjectController);

// Soft Delete / Hard Delete
router.delete('/:projectId', deleteProjectController);

export default router;
