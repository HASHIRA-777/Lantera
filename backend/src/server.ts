import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./routes";
import { tenantMiddleware } from "./core/tenant/tenant.middleware";
import returnRoutes from "./modules/returns/returns.routes";
import backorderRoutes from "./modules/backorder/backorder.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import batchRoutes from "./modules/batching/batch.routes";
import invoiceRoutes from "./modules/finance/invoice.routes";

dotenv.config();

const app = express();

/* ===============================
   GLOBAL LOGGER
================================ */
app.use((req, _res, next) => {
  console.log("GLOBAL HIT:", req.method, req.url);
  next();
});

/* ===============================
   CORE MIDDLEWARE (MOVE UP)
================================ */
app.use(cors());
app.use(express.json());   // ✅ MUST COME BEFORE ANY CUSTOM MIDDLEWARE

/* ===============================
   TENANT MIDDLEWARE (MOVE DOWN)
================================ */

/* ===============================
   API ROUTES
================================ */
app.use("/api", routes);

/* ===============================
   TEST ROUTES
================================ */
app.get("/test", (_req, res) => {
  res.send("Lantera test working");
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });
});

/* ===============================
   RETURNS ROUTES
================================ */
app.use("/api/returns", returnRoutes);

/* ===============================
   START SERVER
================================ */
const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Lantera API running on ${PORT}`);
});
/* ===============================
   DASHBOARD ROUTES
================================ */
app.use("/api/dashboard", dashboardRoutes);

/* ===============================
   BACKORDER ROUTES
================================ */
app.use("/api/backorders", backorderRoutes);

/* ===============================
   BATCH ROUTES
================================ */
app.use("/api/batches", batchRoutes);

/* ==============================   
   INVOICE ROUTES
================================ */
app.use("/api/invoices", invoiceRoutes);
