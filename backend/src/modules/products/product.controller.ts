import { Request, Response } from "express"
import { prisma } from "../../core/db/prisma"

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, manufacturer, ptr, mrp, gstRate, discount, hsnCode } = req.body;

    const distributorId = (req as any).tenant?.distributorId;

    // ✅ IMPORTANT CHECK
    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        manufacturer,
        ptr,
        mrp,
        gstRate: gstRate || 12,
        discount: discount || 0,
        hsnCode,
        distributorId // ✅ FIXED
      }
    });

    res.json(product);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to create product"
    });
  }
};