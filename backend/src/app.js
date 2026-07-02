import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiter.js";
import { authRouter } from "./routes/authRoutes.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { budgetRouter } from "./routes/budgetRoutes.js";
import { dashboardRouter } from "./routes/dashboardRoutes.js";
import { expenseRouter } from "./routes/expenseRoutes.js";
import { incomeRouter } from "./routes/incomeRoutes.js";
import { recurringRouter } from "./routes/recurringRoutes.js";
import { exportRouter } from "./routes/exportRoutes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("short"));

  app.get("/", (_request, response) => {
    response.json({
      message: "Finance Tracker backend is running",
      health: "/api/health",
    });
  });

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/api/health/full", async (_request, response) => {
    const checks = { server: true, mongodb: false, pythonService: false };

    try {
      const mongoose = await import("mongoose");
      checks.mongodb = mongoose.default.connection.readyState === 1;
    } catch { /* not connected */ }

    try {
      const pythonResponse = await fetch(`${env.pythonServiceUrl}/health`);
      checks.pythonService = pythonResponse.ok;
    } catch { /* unreachable */ }

    const allOk = Object.values(checks).every(Boolean);
    return response.status(allOk ? 200 : 503).json({ status: allOk ? "ok" : "degraded", checks });
  });

  app.use("/api/auth", authLimiter, authRouter);
  app.use("/api/admin", apiLimiter, adminRouter);
  app.use("/api/expenses", apiLimiter, expenseRouter);
  app.use("/api/budgets", apiLimiter, budgetRouter);
  app.use("/api/dashboard", apiLimiter, dashboardRouter);
  app.use("/api/incomes", apiLimiter, incomeRouter);
  app.use("/api/recurring", apiLimiter, recurringRouter);
  app.use("/api/export", apiLimiter, exportRouter);

  app.use(errorHandler);

  return app;
}
