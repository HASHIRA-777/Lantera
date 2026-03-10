import orderRoutes from "./routes/order.routes";
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';
import distributorRoutes from './routes/distributor.routes';
import batchRoutes from "./routes/batch.routes";
import picklistRoutes from './routes/picklist.routes';
import warehouseRoutes from './routes/warehouse.routes';
import dispatchRoutes from "./routes/dispatch.routes";
import invoiceRoutes from "./routes/invoice.routes";


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/distributor', distributorRoutes);
app.use('/api', routes);
app.use("/api/batch", batchRoutes);
app.use("/api/orders", orderRoutes);
app.use('/api/picklist', picklistRoutes);
app.use('/api/warehouse', warehouseRoutes);
app.use("/api/dispatch", dispatchRoutes);
app.use("/api/invoice", invoiceRoutes);

app.get("/test", (req, res) => {
  res.send("Lantera test working");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
console.log(`Lantera API running on ${PORT}`);
});
