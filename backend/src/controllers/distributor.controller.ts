import { Request, Response } from "express";

export const getQueue = async (req: Request, res: Response) => {
  try {

    // Later this will come from database
    const orders = [
      {
        orderId: 101,
        pharmacy: "Apollo Pharmacy",
        items: [
          { name: "Paracetamol 500mg", quantity: 20 },
          { name: "ORS", quantity: 5 }
        ],
        status: "PENDING",
        createdAt: new Date()
      },
      {
        orderId: 102,
        pharmacy: "MedPlus",
        items: [
          { name: "Azithromycin", quantity: 10 }
        ],
        status: "PENDING",
        createdAt: new Date()
      }
    ];

    res.json({
      success: true,
      queue: orders
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to fetch distributor queue"
    });

  }
};