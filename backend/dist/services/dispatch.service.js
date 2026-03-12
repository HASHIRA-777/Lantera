"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.completeDelivery = exports.dispatchBatch = exports.completeDispatch = void 0;
const prisma_1 = require("../db/prisma");
/* ===============================
   VERIFY PICKLIST & DISPATCH
================================ */
const completeDispatch = async (batchId) => {
    const picklist = await prisma_1.prisma.picklist.findFirst({
        where: { batchId },
        include: { items: true }
    });
    if (!picklist) {
        throw new Error("Picklist not found");
    }
    for (const item of picklist.items) {
        if (item.pickedQty < item.requiredQty) {
            throw new Error("Not all items are picked");
        }
    }
    await prisma_1.prisma.order.updateMany({
        where: { batchId },
        data: {
            status: "DISPATCHED"
        }
    });
    await prisma_1.prisma.dispatchBatch.update({
        where: { id: batchId },
        data: {
            status: "DISPATCHED"
        }
    });
    return {
        message: "Batch dispatched successfully"
    };
};
exports.completeDispatch = completeDispatch;
/* ===============================
   MANUAL DISPATCH
================================ */
const dispatchBatch = async (batchId) => {
    const batch = await prisma_1.prisma.dispatchBatch.findUnique({
        where: { id: batchId }
    });
    if (!batch) {
        throw new Error("Batch not found");
    }
    if (batch.status !== "READY") {
        throw new Error("Batch is not ready for dispatch");
    }
    await prisma_1.prisma.dispatchBatch.update({
        where: { id: batchId },
        data: { status: "DISPATCHED" }
    });
    return {
        message: "Batch dispatched successfully"
    };
};
exports.dispatchBatch = dispatchBatch;
/* ===============================
   DELIVERY COMPLETION
================================ */
const completeDelivery = async (batchId) => {
    const batch = await prisma_1.prisma.dispatchBatch.findUnique({
        where: { id: batchId }
    });
    if (!batch) {
        throw new Error("Batch not found");
    }
    if (batch.status !== "DISPATCHED") {
        throw new Error("Batch must be dispatched first");
    }
    await prisma_1.prisma.dispatchBatch.update({
        where: { id: batchId },
        data: { status: "DELIVERED" }
    });
    return {
        message: "Batch delivered successfully"
    };
};
exports.completeDelivery = completeDelivery;
