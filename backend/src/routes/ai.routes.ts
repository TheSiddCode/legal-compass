import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { chat } from '../controllers/ai.controller';

const router = Router();
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many AI requests. Please try again shortly.' },
});

router.post('/chat', aiLimiter, chat);

export default router;
