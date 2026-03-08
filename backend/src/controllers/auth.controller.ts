
import { Request, Response } from 'express';
import { prisma } from '../db/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
try {
const { phone, password } = req.body;

const user = await prisma.user.findUnique({
where: { phone },
include: { retailer: true }
});

if (!user) return res.status(404).json({ error: 'User not found' });

const valid = await bcrypt.compare(password, user.password);
if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

const token = jwt.sign(
{ userId: user.id, role: user.role },
process.env.JWT_SECRET || "lantera_secret",
{ expiresIn: "24h" }
);

const { password: _, ...userSafe } = user;
res.json({ token, user: userSafe });

} catch (err) {
res.status(500).json({ error: "Login failed" });
}
};
