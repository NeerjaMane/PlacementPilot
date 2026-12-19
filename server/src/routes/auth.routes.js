import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, register, session } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireSameOrigin } from '../middleware/requireSameOrigin.js';
import { validateBody } from '../middleware/validateBody.js';
import { loginSchema, registerSchema } from '../validators/auth.validators.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/register', requireSameOrigin, authLimiter, validateBody(registerSchema), register);
router.post('/login', requireSameOrigin, authLimiter, validateBody(loginSchema), login);
router.post('/logout', requireSameOrigin, logout);
router.get('/session', requireAuth, session);

export default router;
