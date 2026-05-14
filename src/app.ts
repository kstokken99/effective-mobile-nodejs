import { Router } from 'express';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './modules/auth/auth.router';
import { usersRouter } from './modules/users/users.router';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use(errorHandler);

export { router as appRouter };
