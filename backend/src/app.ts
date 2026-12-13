import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import eventRoutes from "./modules/events/events.routes.js";
import bookingRoutes from "./modules/bookings/bookings.routes.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/events", eventRoutes);
  app.use("/api/bookings", bookingRoutes);

  app.use(errorHandler);
  return app;
}

if (process.env.VERCEL && process.env.VERCEL_ENV !== "development" &&
    (!process.env.DATABASE_URL || !process.env.JWT_SECRET)) {
  throw new Error("Set DATABASE_URL and JWT_SECRET in Vercel before serving requests.");
}

export default createApp();
