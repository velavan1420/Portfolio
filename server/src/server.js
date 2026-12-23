
import "dotenv/config";
import dns from "node:dns";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { connectDatabase } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import productsRoutes from "./routes/productsRoutes.js";
import clientProductsRoutes from "./routes/clientProductsRoutes.js";
import clientsRoutes from "./routes/clientsRoutes.js";
import servicesRoutes from "./routes/servicesRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";
import enquiriesRoutes from "./routes/enquiriesRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";

// Optional DNS override for local development only.
// Do not configure MONGODB_DNS_SERVER on Render.
if (process.env.MONGODB_DNS_SERVER) {
  dns.setServers([process.env.MONGODB_DNS_SERVER]);
}

const app = express();
app.set("trust proxy", 1);

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN =
  process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(helmet());

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "velavan-websites-api"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/client-products", clientProductsRoutes);
app.use("/api/clients", clientsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/enquiries", enquiriesRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/public", publicRoutes);

app.use((err, _req, res, _next) => {
  console.error("API ERROR:", err);

  const status = err.status || 500;

  res.status(status).json({
    message: err.message || "Internal server error."
  });
});

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured.");
    }

    await connectDatabase(process.env.MONGODB_URI);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Velavan Websites API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
