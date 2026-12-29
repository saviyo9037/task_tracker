import { Router } from 'express';
import { login, logout, me, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf, requireTrustedOrigin } from '../middleware/csrf.js';

const router = Router();

router.post('/register', requireTrustedOrigin, register);
router.post('/login', requireTrustedOrigin, login);
router.post('/logout', requireCsrf, logout);
router.get('/me', requireAuth, me);

export default router;
