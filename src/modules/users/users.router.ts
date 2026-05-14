import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { userIdParamsSchema, updateUserSchema } from './users.validation';
import { paginationSchema } from '../../shared/utils/validation';
import {
  getUserHandler,
  listUsersHandler,
  blockUserHandler,
  updateUserHandler,
} from './users.controller';

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get('/:id', validate({ params: userIdParamsSchema }), getUserHandler);
usersRouter.get('/', requireAdmin, validate({ query: paginationSchema }), listUsersHandler);
usersRouter.patch('/:id/block', validate({ params: userIdParamsSchema }), blockUserHandler);
usersRouter.patch('/:id', validate({ params: userIdParamsSchema, body: updateUserSchema }), updateUserHandler);
