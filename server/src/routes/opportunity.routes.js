import { Router } from 'express';
import { browseOpportunities, showOpportunity } from '../controllers/opportunity.controller.js';
import { checkEligibility } from '../controllers/eligibility.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { opportunityQuerySchema } from '../validators/opportunity.validators.js';

const router = Router();

router.use(requireAuth);
router.get('/', validateQuery(opportunityQuerySchema), browseOpportunities);
router.get('/:opportunityId/eligibility', validateObjectId('opportunityId'), checkEligibility);
router.get('/:opportunityId', validateObjectId('opportunityId'), showOpportunity);

export default router;
