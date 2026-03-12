"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOutstanding = void 0;
const prisma_1 = require("../db/prisma");
const getOutstanding = async (req, res) => {
    const retailer = await prisma_1.prisma.retailer.findUnique({
        where: { id: req.params.retailerId },
        select: { outstanding: true, creditLimit: true }
    });
    res.json(retailer);
};
exports.getOutstanding = getOutstanding;
