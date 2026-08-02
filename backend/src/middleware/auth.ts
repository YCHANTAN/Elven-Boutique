import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { sendError } from '../utils/response';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: 'ADMIN' | 'CUSTOMER';
  };
}

export const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'elven_boutique_secret_key_2026';

    jwt.verify(token, secret, (err, decoded) => {
      if (err) {
        return sendError(res, 'Forbidden: Invalid or expired token', 403);
      }
      req.user = decoded as AuthenticatedRequest['user'];
      next();
    });
  } else {
    return sendError(res, 'Unauthorized: Token is missing', 401);
  }
};

export const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return sendError(res, 'Forbidden: Admin access required', 403);
  }
  next();
};

export const optionalAuthenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'elven_boutique_secret_key_2026';

    jwt.verify(token, secret, (err, decoded) => {
      if (!err) {
        req.user = decoded as AuthenticatedRequest['user'];
      }
      next();
    });
  } else {
    next();
  }
};

