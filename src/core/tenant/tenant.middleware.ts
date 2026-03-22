import { Request, Response, NextFunction } from "express";

export interface TenantRequest extends Request {
  tenant?: {
    distributorId: string;
  };
}

export const tenantMiddleware = (
  req: TenantRequest,
  res: Response,
  next: NextFunction
) => {

  // ✅ allow public routes (auth, whatsapp, debug)
  if (
    req.path.startsWith("/api/auth") ||
    req.path.startsWith("/api/whatsapp") ||
    req.path.startsWith("/api/debug")
  ) {
    return next();
  }

  const user = (req as any).user;

  if (!user) {
    return res.status(401).json({
      error: "Unauthorized: user not authenticated"
    });
  }

  const distributorId = user.distributorId;

  if (!distributorId) {
    return res.status(400).json({
      error: "Tenant missing in user context"
    });
  }

  req.tenant = {
    distributorId
  };

  next();
};