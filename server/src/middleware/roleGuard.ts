import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/index.js';

/**
 * Role-based access control middleware.
 * Must be used AFTER the authenticate middleware.
 *
 * @param roles - Allowed roles (e.g., 'admin', 'creator')
 */
export const roleGuard = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authorized — no user found',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Forbidden — requires one of: ${roles.join(', ')}`,
      });
      return;
    }

    next();
  };
};
