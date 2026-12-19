import { Router } from 'express';
import { createPrepItem, listPrepItems, removePrepItem, updatePrepItem } from '../controllers/interviewPrep.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireSameOrigin } from '../middleware/requireSameOrigin.js';
import { validateBody } from '../middleware/validateBody.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { createInterviewPrepSchema, interviewPrepQuerySchema, updateInterviewPrepSchema } from '../validators/interviewPrep.validators.js';

const router = Router();

router.use(requireAuth);
router.get('/', validateQuery(interviewPrepQuerySchema), listPrepItems);
router.post('/', requireSameOrigin, validateBody(createInterviewPrepSchema), createPrepItem);
router.patch('/:itemId', requireSameOrigin, validateObjectId('itemId'), validateBody(updateInterviewPrepSchema), updatePrepItem);
router.delete('/:itemId', requireSameOrigin, validateObjectId('itemId'), removePrepItem);

export default router;
