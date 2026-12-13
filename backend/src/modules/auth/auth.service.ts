import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import * as userRepo from "./user.repository.js";

function signToken(user: { id: string; email: string; role: string }) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.jwtSecret, { expiresIn: "7d" });
}

export async function register(data: { email: string; password: string; name: string; role?: string }) {
  const existing = await userRepo.findByEmail(data.email);
  if (existing) {
    const err: Error & { status?: number } = new Error("Email already registered");
    err.status = 409;
    throw err;
  }
  const hash = await bcrypt.hash(data.password, 10);
  const user = await userRepo.createUser({ email: data.email, password_hash: hash, name: data.name, role: data.role });
  const token = signToken(user);
  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}

export async function login(data: { email: string; password: string }) {
  const user = await userRepo.findByEmail(data.email);
  if (!user) {
    const err: Error & { status?: number } = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }
  const ok = await bcrypt.compare(data.password, user.password_hash);
  if (!ok) {
    const err: Error & { status?: number } = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }
  const token = signToken(user);
  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}
