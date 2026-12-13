import { Pool } from "pg";
import { env } from "../config/env.js";

export const pool = new Pool({
  connectionString: env.databaseUrl
});

export async function checkDb(): Promise<void> {
  await pool.query("SELECT 1");
}
