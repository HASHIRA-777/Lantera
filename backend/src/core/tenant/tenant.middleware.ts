import { Request, Response, NextFunction } from 'express';

/**
 * Tenant isolation middleware
 * Extracts distributorId from JWT token and attaches to request
 * Ensures all subsequent queries are scoped to the tenant
 */
export const tenantMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = (req as any).user;

  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!user.distributorId) {
    return res.status(403).json({
      error: 'Tenant context missing. User must be associated with a distributor.'
    });
  }

  // Attach distributorId to request for use in controllers/services
  (req as any).distributorId = user.distributorId;

  next();
};

/**
 * Get distributorId from request (set by tenantMiddleware)
 */
export const getDistributorId = (req: Request): string => {
  const distributorId = (req as any).distributorId;
  if (!distributorId) {
    throw new Error('Distributor ID not found in request context');
  }
  return distributorId;
};
