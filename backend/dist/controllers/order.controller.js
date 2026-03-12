"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getDistributorOrders = exports.getRetailerOrders = exports.createOrder = void 0;
const prisma_1 = require("../db/prisma");
const createOrder = async (req, res) => {
    try {
        const { retailerId, items, paymentMethod, dispatchSlot } = req.body;
        let totalValue = 0;
        // Map the incoming cart items to Prisma's expected format
        const orderItemsData = items.map((item) => {
            const price = item.product.ptr;
            const quantity = item.qty;
            totalValue += price * quantity;
            return {
                productId: item.product.id,
                quantity: quantity,
                price: price
            };
        });
        const isPayLater = paymentMethod === 'PAY_LATER';
        // Execute order creation and ledger updates in a single transaction
        const result = await prisma_1.prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    retailerId,
                    totalValue,
                    dispatchSlot,
                    paymentStatus: isPayLater ? 'PENDING' : 'PAID',
                    status: 'ORDER_PLACED',
                    items: {
                        create: orderItemsData // <--- Uses the mapped array
                    }
                },
                include: { items: true }
            });
            if (isPayLater) {
                await tx.retailer.update({
                    where: { id: retailerId },
                    data: { outstanding: { increment: totalValue } }
                });
                await tx.ledgerEntry.create({
                    data: {
                        retailerId,
                        amount: totalValue,
                        type: 'CREDIT_UTILIZED',
                        referenceId: order.id
                    }
                });
            }
            return order;
        });
        res.status(201).json(result);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create order' });
    }
};
exports.createOrder = createOrder;
const getRetailerOrders = async (req, res) => {
    try {
        const { id } = req.params;
        const orders = await prisma_1.prisma.order.findMany({
            where: { retailerId: id },
            include: { items: { include: { product: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch retailer orders' });
    }
};
exports.getRetailerOrders = getRetailerOrders;
const getDistributorOrders = async (req, res) => {
    try {
        const orders = await prisma_1.prisma.order.findMany({
            include: {
                retailer: true,
                items: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        res.json(orders);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to fetch orders"
        });
    }
};
exports.getDistributorOrders = getDistributorOrders;
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ['MERGED', 'PROCESSING', 'DISPATCHED', 'DELIVERED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status update' });
        }
        const order = await prisma_1.prisma.order.update({
            where: { id },
            data: { status }
        });
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update order status' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
