import { Router } from 'express';
import { register, login, refresh, getProfile } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { registerRules, loginRules, refreshRules, validate } from '../utils/validators.js';

const router = Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/refresh', refreshRules, validate, refresh);
router.get('/profile', protect, getProfile);

export default router;
