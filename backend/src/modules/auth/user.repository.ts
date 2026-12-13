import { pool } from "../../db/pool.js";

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: string;
  created_at: string;
}

export async function findByEmail(email: string): Promise<UserRow | null> {
  const { rows } = await pool.query<UserRow>("SELECT * FROM users WHERE email=$1", [email]);
  return rows[0] || null;
}

export async function createUser(data: { email: string; password_hash: string; name: string; role?: string }): Promise<UserRow> {
  const { rows } = await pool.query<UserRow>(
    "INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,$4) RETURNING *",
    [data.email, data.password_hash, data.name, data.role || "user"]
  );
  return rows[0];
}
