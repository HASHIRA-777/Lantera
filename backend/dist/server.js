"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const order_routes_1 = __importDefault(require("./routes/order.routes"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const routes_1 = __importDefault(require("./routes"));
const distributor_routes_1 = __importDefault(require("./routes/distributor.routes"));
const batch_routes_1 = __importDefault(require("./routes/batch.routes"));
const picklist_routes_1 = __importDefault(require("./routes/picklist.routes"));
const warehouse_routes_1 = __importDefault(require("./routes/warehouse.routes"));
const dispatch_routes_1 = __importDefault(require("./routes/dispatch.routes"));
const invoice_routes_1 = __importDefault(require("./routes/invoice.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express_1.default.json());
app.use('/api/distributor', distributor_routes_1.default);
app.use('/api', routes_1.default);
app.use("/api/batch", batch_routes_1.default);
app.use("/api/orders", order_routes_1.default);
app.use('/api/picklist', picklist_routes_1.default);
app.use('/api/warehouse', warehouse_routes_1.default);
app.use("/api/dispatch", dispatch_routes_1.default);
app.use("/api/invoice", invoice_routes_1.default);
app.get("/test", (req, res) => {
    res.send("Lantera test working");
});
// File: backend/src/server.ts
// Add this near other app.get routes, before app.listen:
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});
const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lantera API running on ${PORT}`);
});
