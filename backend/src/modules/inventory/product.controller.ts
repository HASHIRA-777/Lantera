
import { Request, Response } from 'express';
import { prisma } from '../../core/db/prisma';

export const getProducts = async (req: Request, res: Response) => {
try {
const products = await prisma.product.findMany();
res.json(products);
} catch {
res.status(500).json({ error: 'Failed to fetch products' });
}
};
