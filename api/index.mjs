import { createApp } from "../backend/dist/app.js";

if (process.env.VERCEL && (!process.env.DATABASE_URL || !process.env.JWT_SECRET)) {
  throw new Error("Set DATABASE_URL and JWT_SECRET in Vercel before serving requests.");
}

export default createApp();
