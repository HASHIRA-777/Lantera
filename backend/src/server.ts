import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./routes";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json());

/*
  All API routes now go through the router
*/
app.use("/api", routes);

/* Test route */
app.get("/test", (_req, res) => {
  res.send("Lantera test working");
});

/* Health check */
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Lantera API running on ${PORT}`);
});