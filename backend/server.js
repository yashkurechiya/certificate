import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import certificateRoutes from "./src/routes/certificateRoutes.js";
import verificationRoutes from "./src/routes/verificationRoutes.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ success: true, message: "API is running" }));

const verifyLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 });
app.use("/api/verify", verifyLimiter, verificationRoutes);
app.use("/api/certificates", certificateRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Unexpected server error" });
});

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
  process.exit(1);
}
