"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBatchOrders = exports.mergeOrdersToBatch = exports.changeBatchStatus = exports.getPicklist = exports.listBatches = exports.createBatch = void 0;
const batch_service_1 = require("../services/batch.service");
const batch_store_1 = require("../services/batch.store");
const createBatch = async (req, res) => {
    try {
        const orders = req.body.orders;
        const mergedItems = (0, batch_service_1.mergeOrders)(orders);
        const batch = (0, batch_store_1.saveBatch)(mergedItems);
        res.json({
            message: "Batch created",
            batch
        });
    }
    catch (error) {
        res.status(500).json({
            error: "Batch creation failed"
        });
    }
};
exports.createBatch = createBatch;
const listBatches = (req, res) => {
    try {
        const batches = (0, batch_store_1.getAllBatches)();
        res.json({
            success: true,
            batches
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch batches"
        });
    }
};
exports.listBatches = listBatches;
const getPicklist = (req, res) => {
    try {
        const batchId = Number(req.params.id);
        const batch = (0, batch_store_1.getBatch)(batchId);
        if (!batch) {
            return res.status(404).json({
                error: "Batch not found"
            });
        }
        const picklist = Object.entries(batch.items).map(([medicine, quantity]) => ({
            medicine,
            quantity
        }));
        res.json({
            batchId: batch.id,
            items: picklist
        });
    }
    catch (error) {
        res.status(500).json({
            error: "Failed to generate picklist"
        });
    }
};
exports.getPicklist = getPicklist;
const changeBatchStatus = (req, res) => {
    try {
        const batchId = Number(req.params.id);
        const { status } = req.body;
        const batch = (0, batch_store_1.updateBatchStatus)(batchId, status);
        if (!batch) {
            return res.status(404).json({
                error: "Batch not found"
            });
        }
        res.json({
            message: "Batch status updated",
            batch
        });
    }
    catch (error) {
        res.status(500).json({
            error: "Failed to update batch status"
        });
    }
};
exports.changeBatchStatus = changeBatchStatus;
const prisma_1 = require("../db/prisma");
const mergeOrdersToBatch = async (req, res) => {
    try {
        const { orderIds } = req.body;
        if (!orderIds || orderIds.length === 0) {
            return res.status(400).json({
                error: "No orders provided"
            });
        }
        const result = await prisma_1.prisma.$transaction(async (tx) => {
            const batch = await tx.dispatchBatch.create({
                data: {}
            });
            await tx.order.updateMany({
                where: {
                    id: { in: orderIds }
                },
                data: {
                    batchId: batch.id,
                    status: "MERGED"
                }
            });
            return batch;
        });
        res.json({
            message: "Orders merged into batch",
            batch: result
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Batch merge failed"
        });
    }
};
exports.mergeOrdersToBatch = mergeOrdersToBatch;
const getBatchOrders = async (req, res) => {
    try {
        const { id } = req.params;
        const batch = await prisma_1.prisma.dispatchBatch.findUnique({
            where: { id },
            include: {
                orders: {
                    include: {
                        retailer: true,
                        items: {
                            include: {
                                product: true
                            }
                        }
                    }
                }
            }
        });
        if (!batch) {
            return res.status(404).json({
                error: "Batch not found"
            });
        }
        res.json({
            batchId: batch.id,
            orders: batch.orders
        });
    }
    catch (error) {
        res.status(500).json({
            error: "Failed to fetch batch orders"
        });
    }
};
exports.getBatchOrders = getBatchOrders;
