"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const node_fetch_1 = __importDefault(require("node-fetch"));
const prisma = new client_1.PrismaClient();
async function main() {
    const batches = await prisma.dispatchBatch.findMany();
    for (const batch of batches) {
        console.log("Generating picklist for batch:", batch.id);
        const res = await (0, node_fetch_1.default)(`http://localhost:5000/api/picklist/generate/${batch.id}`, { method: "POST" });
        const data = await res.json();
        console.log(data);
    }
}
main()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
});
