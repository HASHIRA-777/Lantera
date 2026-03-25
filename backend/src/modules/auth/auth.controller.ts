
import { Request, Response } from 'express';
import { prisma } from '../../core/db/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
try {
     console.log("LOGIN HIT");
     console.log(req.body);
     console.log(req.headers);
const { phone, password } = req.body;

const distributorId = req.headers["x-distributor-id"] as string;

const user = await prisma.user.findFirst({
  where: {
    phone,
    distributorId
  }
});

if (!user) return res.status(404).json({ error: 'User not found' });

const valid = await bcrypt.compare(password, user.password);
if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

const token = jwt.sign(
  {
    userId: user.id,
    role: user.role,
    distributorId: user.distributorId
  },
  process.env.JWT_SECRET!, // ✅ REMOVE fallback
  { expiresIn: "24h" }
);

const { password: _, ...userSafe } = user;
res.json({ token, user: userSafe });

} catch (err) {
res.status(500).json({ error: "Login failed" });
}
};


