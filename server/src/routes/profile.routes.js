import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireSameOrigin } from '../middleware/requireSameOrigin.js';
import { validateBody } from '../middleware/validateBody.js';
import { updateProfileSchema } from '../validators/profile.validators.js';

const router = Router();

router.use(requireAuth);
router.get('/', getProfile);
router.put('/', requireSameOrigin, validateBody(updateProfileSchema), updateProfile);

export default router;
