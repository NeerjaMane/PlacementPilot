import { Router } from 'express';
import { createApplication, listApplications, updateApplication } from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireSameOrigin } from '../middleware/requireSameOrigin.js';
import { validateBody } from '../middleware/validateBody.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { applicationQuerySchema, createApplicationSchema, updateApplicationSchema } from '../validators/application.validators.js';

const router = Router();

router.use(requireAuth);
router.get('/', validateQuery(applicationQuerySchema), listApplications);
router.post('/', requireSameOrigin, validateBody(createApplicationSchema), createApplication);
router.patch('/:applicationId', requireSameOrigin, validateObjectId('applicationId'), validateBody(updateApplicationSchema), updateApplication);

export default router;
