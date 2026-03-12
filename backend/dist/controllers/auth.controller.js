"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const prisma_1 = require("../db/prisma");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const login = async (req, res) => {
    try {
        const { phone, password } = req.body;
        const user = await prisma_1.prisma.user.findUnique({
            where: { phone }
        });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const valid = await bcryptjs_1.default.compare(password, user.password);
        if (!valid)
            return res.status(401).json({ error: 'Invalid credentials' });
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || "lantera_secret", { expiresIn: "24h" });
        const { password: _, ...userSafe } = user;
        res.json({ token, user: userSafe });
    }
    catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
};
exports.login = login;
