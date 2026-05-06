import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import itemsRoutes from "./routes/items.routes.js";

dotenv.config();

const app = express();

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((value) => value.trim())
  : "*";

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.use((req, res, next) => {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const isSuccess = res.statusCode < 400;
    const statusText = isSuccess ? "BERHASIL" : "GAGAL";
    console.log(
      `[BACKEND][${statusText}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`
    );
  });

  next();
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/items", itemsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
