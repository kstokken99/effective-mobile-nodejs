import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as Record<string, string>;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (err: unknown) {
      const zodError = err as { issues?: Array<{ message: string; path: (string | number)[] }> };
      if (zodError.issues) {
        const message = zodError.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join(', ');

        _res.status(400).json({
          error: {
            message: `Validation error: ${message}`,
            status: 400,
          },
        });
        return;
      }
      next(err);
    }
  };
}
