"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = void 0;
const prisma_1 = require("../db/prisma");
const getProducts = async (req, res) => {
    try {
        const products = await prisma_1.prisma.product.findMany();
        res.json(products);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};
exports.getProducts = getProducts;
