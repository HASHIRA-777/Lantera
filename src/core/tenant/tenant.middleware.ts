import { Request, Response, NextFunction } from "express";

export interface TenantRequest extends Request {
  tenant?: {
    distributorId: string;
  };
}

export const tenantMiddleware = (req: any, res: any, next: any) => {
  try {
    const distributorId = req.headers["x-distributor-id"];

    if (!distributorId) {
      return res.status(400).json({
        error: "Missing distributor id"
      });
    }

    // ✅ ONLY assign, DO NOT modify req.body
    req.tenant = {
      distributorId: String(distributorId)
    };

    next();

  } catch (err) {
    next(err);
  }
};