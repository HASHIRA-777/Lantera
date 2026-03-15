import { Request, Response, NextFunction } from "express";

export interface TenantRequest extends Request {
  tenant?: {
    distributorId: string;
  };
}

export const tenantMiddleware = (
  req: TenantRequest,
  _res: Response,
  next: NextFunction
) => {

  // Temporary: read distributor from header
  const distributorId = req.headers["x-distributor-id"] as string;

  if (!distributorId) {
    return next();
  }

  req.tenant = {
    distributorId
  };

  next();
};