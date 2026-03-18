import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./routes";
import { tenantMiddleware } from "./core/tenant/tenant.middleware";
import returnRoutes from "./modules/returns/returns.routes"

dotenv.config();

const app = express();
/*
 TenantMiddleware
*/
app.use("/api", tenantMiddleware); 

/*
  Middleware
*/
app.use(cors());
app.use(express.json());

/*
  API routes
*/
app.use("/api", routes);

/*
  Test route
*/
app.get("/test", (_req, res) => {
  res.send("Lantera test working");
});

/*
  Health check
*/
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });
});

/*
  Returns routes
*/

app.use("/api/returns", returnRoutes);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Lantera API running on ${PORT}`);
});
