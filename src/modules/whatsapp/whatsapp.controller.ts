import { prisma } from "../../core/db/prisma";
import { parseOrderMessage } from "./parser.service";

/* ===============================
   RECEIVE MESSAGE → CREATE DRAFT
================================ */

export const receiveMessage = async (req: any, res: any) => {

  try {

    const distributorId = req.tenant?.distributorId;
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({
        error: "Phone and message required"
      });
    }

    /* ------------------
       FIND RETAILER
    ------------------ */

    const retailer = await prisma.retailer.findFirst({
      where: { phone }
    });

    if (!retailer) {
      return res.status(404).json({
        error: "Retailer not found"
      });
    }

    /* ------------------
       PARSE MESSAGE
    ------------------ */

    const items = await parseOrderMessage(message, retailer.id);

    if (!items.length) {
      return res.status(400).json({
        error: "No valid items found"
      });
    }

    /* ------------------
       CREATE DRAFT ORDER
    ------------------ */

    const order = await prisma.order.create({
      data: {
        retailerId: retailer.id,
        distributorId,
        totalValue: 0,
        status: "DRAFT",
        paymentStatus: "PENDING",
        dispatchSlot: "MORNING",
        items: {
          create: items.map((i: any) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: 0
          }))
        }
      },
      include: {
        items: { include: { product: true } }
      }
    });

    /* ------------------
       RESPONSE (simulate WhatsApp reply)
    ------------------ */

    const summary = order.items.map(i =>
      `${i.product.name} x${i.quantity}`
    ).join(", ");

    res.json({
      message: "Draft order created",
      orderId: order.id,
      confirmationText: `You ordered: ${summary}. Reply YES to confirm or EDIT`
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "WhatsApp processing failed"
    });

  }

};

/* ===============================
   CONFIRM ORDER (WHATSAPP YES)
================================ */

export const confirmOrder = async (req: any, res: any) => {

  try {

    const { orderId } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.status !== "DRAFT") {
      return res.json({ message: "Already processed" });
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "CONFIRMED"
      }
    });

    res.json({
      message: "Order confirmed. Awaiting distributor approval."
    });

  } catch (error) {

    res.status(500).json({ error: "Confirmation failed" });

  }

};